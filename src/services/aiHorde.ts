import { AI_HORDE_ANON_KEY, AI_HORDE_API_URL, AI_HORDE_CLIENT_AGENT } from '../config/version';
import {
  HordeConnectionStatus,
  HordeModelInfo,
  HordeQueueProgress,
  ResponseLanguageMode,
  SamplingSettings,
} from '../types/models';
import { estimateTokens } from './lorebookScanner';

export interface HordeStatusResult {
  status: HordeConnectionStatus;
  models: HordeModelInfo[];
  totalWorkers: number;
  errorMessage?: string;
}

const CORS_RELAY_PREFIX = 'https://corsproxy.io/?url=';

const ANON_MAX_CONTEXT_LENGTH = 2048;
const ANON_MAX_RESPONSE_LENGTH = 300;
const ANON_MAX_PROMPT_CHARS = 3200;

const REGISTERED_MAX_CONTEXT_LENGTH = 4096;
const REGISTERED_MAX_RESPONSE_LENGTH = 450;

function getHordeHeaders(apiKey?: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    apikey: apiKey?.trim() || AI_HORDE_ANON_KEY,
    'Client-Agent': AI_HORDE_CLIENT_AGENT,
  };
}

function isAnonymousKey(apiKey?: string): boolean {
  const key = (apiKey || '').trim();
  return !key || key === AI_HORDE_ANON_KEY;
}

function abortableDelay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function isNetworkFetchError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.name === 'AbortError') return false;
  const msg = err.message.toLowerCase();
  return (
    err instanceof TypeError ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed')
  );
}

async function parseHordeHttpError(res: Response, actionLabel: string): Promise<Error> {
  const rawText = await res.text().catch(() => '');
  let apiMessage = '';
  let rcCode = '';

  if (rawText) {
    try {
      const parsed = JSON.parse(rawText) as {
        message?: string;
        rc?: string;
        errors?: Record<string, string>;
      };
      apiMessage = parsed.message || '';
      rcCode = parsed.rc || '';
      if (!apiMessage && parsed.errors && typeof parsed.errors === 'object') {
        apiMessage = Object.entries(parsed.errors)
          .map(([k, v]) => `${k}: ${v}`)
          .join('; ');
      }
    } catch {
      apiMessage = rawText.slice(0, 220);
    }
  }

  let statusHint = '';
  if (res.status === 400) {
    statusHint = 'Invalid request parameters or prompt/context exceeded worker limits.';
  } else if (res.status === 401) {
    statusHint = 'Invalid AI Horde API Key. Reset to anonymous key (0000000000) or verify your key.';
  } else if (res.status === 429) {
    statusHint = 'Rate limit reached on AI Horde. Wait a few seconds and retry.';
  } else if (res.status === 503) {
    statusHint = 'AI Horde is temporarily overloaded or in maintenance mode (503).';
  }

  const rcPart = rcCode ? ` [${rcCode}]` : '';
  const detail = apiMessage || statusHint || res.statusText;
  return new Error(`AI Horde ${actionLabel} HTTP ${res.status}${rcPart}: ${detail}`);
}

/**
 * Performs a direct fetch to AI Horde; if a browser CORS/network error occurs
 * (e.g. on a 4xx response lacking CORS headers or strict shield filtering),
 * automatically retries via a public CORS relay so Brave Shields stays enabled.
 */
async function fetchWithCorsFallback(
  url: string,
  init: RequestInit,
  signal?: AbortSignal
): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    if (!isNetworkFetchError(err)) {
      throw err;
    }

    // Retry direct once after brief pause, then automatically fall back to CORS relay
    await abortableDelay(800, signal);
    try {
      return await fetch(url, init);
    } catch (secondErr) {
      if (!isNetworkFetchError(secondErr)) {
        throw secondErr;
      }
      const relayUrl = `${CORS_RELAY_PREFIX}${encodeURIComponent(url)}`;
      try {
        return await fetch(relayUrl, init);
      } catch (relayErr) {
        if (isNetworkFetchError(relayErr)) {
          throw new Error(
            'Unable to reach aihorde.net directly or via CORS relay. Check your internet connection and try again.'
          );
        }
        throw relayErr;
      }
    }
  }
}

/**
 * Checks AI Horde heartbeat and retrieves currently online text worker models.
 */
export async function checkHordeStatus(apiKey?: string): Promise<HordeStatusResult> {
  const headers = getHordeHeaders(apiKey);
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const [hbRes, modelsRes] = await Promise.all([
      fetchWithCorsFallback(
        `${AI_HORDE_API_URL}/status/heartbeat`,
        { method: 'GET', headers, signal: controller.signal },
        controller.signal
      ),
      fetchWithCorsFallback(
        `${AI_HORDE_API_URL}/status/models?type=text`,
        { method: 'GET', headers, signal: controller.signal },
        controller.signal
      ),
    ]);

    clearTimeout(timeoutId);

    if (!hbRes.ok) {
      return {
        status: 'disconnected',
        models: [],
        totalWorkers: 0,
        errorMessage: `HTTP ${hbRes.status} ${hbRes.statusText}`,
      };
    }

    let models: HordeModelInfo[] = [];
    if (modelsRes.ok) {
      const raw = (await modelsRes.json()) as Array<Record<string, unknown>>;
      if (Array.isArray(raw)) {
        models = raw
          .map((m) => ({
            name: String(m.name ?? ''),
            count: Number(m.count ?? 0),
            queued: Number(m.queued ?? 0),
            eta: Number(m.eta ?? 0),
            jobs: Number(m.jobs ?? 0),
            performance: Number(m.performance ?? 0),
          }))
          .filter((m) => m.name && m.count > 0)
          .sort((a, b) => {
            if (b.count !== a.count) return b.count - a.count;
            return a.eta - b.eta;
          });
      }
    }

    const totalWorkers = models.reduce((sum, m) => sum + m.count, 0);
    return {
      status: 'connected',
      models,
      totalWorkers,
    };
  } catch (err) {
    return {
      status: 'disconnected',
      models: [],
      totalWorkers: 0,
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Formats chat messages into a clean ChatML prompt strictly trimmed to fit
 * both the token budget and character budget (<= 3200 chars for anonymous keys).
 */
export function formatMessagesToHordePrompt(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  maxContextLength: number,
  maxResponseLength: number,
  maxPromptChars?: number
): string {
  const tokenBudget = Math.max(512, maxContextLength - maxResponseLength - 128);
  const charBudget = maxPromptChars ?? tokenBudget * 3;

  const systemPrimary = messages[0]?.role === 'system' ? messages[0] : null;
  const rest = systemPrimary ? messages.slice(1) : messages;

  // Cap system block to at most 60% of charBudget so recent dialogue always fits
  const maxSystemChars = Math.floor(charBudget * 0.62);
  let systemContent = systemPrimary ? systemPrimary.content.trim() : '';
  if (systemContent.length > maxSystemChars) {
    systemContent = `${systemContent.slice(0, maxSystemChars - 3)}...`;
  }

  let usedChars = systemContent ? systemContent.length + 32 : 0;
  let usedTokens = systemContent ? estimateTokens(systemContent) + 12 : 0;

  const keptReversed: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];

  for (let i = rest.length - 1; i >= 0; i--) {
    const msg = rest[i];
    const text = msg.content.trim();
    const blockChars = text.length + 30;
    const blockTokens = estimateTokens(text) + 10;

    if (
      (usedChars + blockChars <= charBudget && usedTokens + blockTokens <= tokenBudget) ||
      keptReversed.length === 0
    ) {
      usedChars += blockChars;
      usedTokens += blockTokens;
      keptReversed.push({ role: msg.role, content: text });
    } else if (msg.role === 'system' && usedChars + blockChars <= charBudget + 300) {
      usedChars += blockChars;
      usedTokens += blockTokens;
      keptReversed.push({ role: msg.role, content: text });
    }
  }

  const ordered = [
    ...(systemContent ? [{ role: 'system' as const, content: systemContent }] : []),
    ...keptReversed.reverse(),
  ];

  const blocks = ordered.map((m) => `<|im_start|>${m.role}\n${m.content}<|im_end|>`);
  blocks.push('<|im_start|>assistant\n');
  let finalPrompt = blocks.join('\n');

  if (maxPromptChars && finalPrompt.length > maxPromptChars) {
    // Hard-cap keeping the tail (latest turns + assistant cue) intact
    const overflow = finalPrompt.length - maxPromptChars;
    if (systemContent.length > overflow + 200) {
      const shortenedSystem = `${systemContent.slice(0, systemContent.length - overflow - 4)}...`;
      ordered[0] = { role: 'system', content: shortenedSystem };
      const rebuilt = ordered.map((m) => `<|im_start|>${m.role}\n${m.content}<|im_end|>`);
      rebuilt.push('<|im_start|>assistant\n');
      finalPrompt = rebuilt.join('\n');
    } else {
      finalPrompt = finalPrompt.slice(-maxPromptChars);
    }
  }

  return finalPrompt;
}

function cleanGeneratedOutput(raw: string): string {
  return raw
    .replace(/<\|im_end\|>[\s\S]*$/g, '')
    .replace(/<\|im_start\|>[\s\S]*$/g, '')
    .replace(/<\/?assistant>/gi, '')
    .trim();
}

async function cancelHordeJob(jobId: string, apiKey?: string): Promise<void> {
  try {
    await fetchWithCorsFallback(
      `${AI_HORDE_API_URL}/generate/text/status/${encodeURIComponent(jobId)}`,
      {
        method: 'DELETE',
        headers: getHordeHeaders(apiKey),
      }
    );
  } catch {
    // Best-effort cancellation
  }
}

export interface GenerateHordeParams {
  apiKey: string;
  autoSelectModel: boolean;
  selectedModels: string[];
  onlineModels: HordeModelInfo[];
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  sampling: SamplingSettings;
  signal?: AbortSignal;
  onProgress?: (progress: HordeQueueProgress) => void;
}

export interface GenerateHordeResult {
  text: string;
  modelUsed?: string;
}

/**
 * Full AI Horde asynchronous text generation flow:
 * POST /generate/text/async -> poll GET /generate/text/check/{id} (2s) -> GET /generate/text/status/{id}
 */
export async function generateHordeText(
  params: GenerateHordeParams
): Promise<GenerateHordeResult> {
  const headers = getHordeHeaders(params.apiKey);
  const anon = isAnonymousKey(params.apiKey);

  const maxAllowedCtx = anon ? ANON_MAX_CONTEXT_LENGTH : REGISTERED_MAX_CONTEXT_LENGTH;
  const maxAllowedLen = anon ? ANON_MAX_RESPONSE_LENGTH : REGISTERED_MAX_RESPONSE_LENGTH;

  const safeContextLength = Math.max(
    1024,
    Math.min(maxAllowedCtx, Math.round(params.sampling.maxContextLength || maxAllowedCtx))
  );
  const safeMaxLength = Math.max(
    64,
    Math.min(maxAllowedLen, Math.round(params.sampling.maxLength || maxAllowedLen))
  );

  const prompt = formatMessagesToHordePrompt(
    params.messages,
    safeContextLength,
    safeMaxLength,
    anon ? ANON_MAX_PROMPT_CHARS : undefined
  );

  const payload: Record<string, unknown> = {
    prompt,
    params: {
      n: 1,
      max_context_length: safeContextLength,
      max_length: safeMaxLength,
      temperature: Math.max(0.05, Math.min(2, Number(params.sampling.temperature) || 0.85)),
      top_p: Math.max(0.05, Math.min(1, Number(params.sampling.topP) || 0.9)),
      top_k: Math.max(0, Math.min(100, Math.round(Number(params.sampling.topK) || 40))),
      rep_pen: Math.max(1.0, Math.min(2.0, Number(params.sampling.repPen) || 1.12)),
    },
    trusted_workers: false,
    slow_workers: true,
  };

  // Only include `models` when the user explicitly disabled Auto mode and selected models
  if (!params.autoSelectModel && params.selectedModels.length > 0) {
    const onlineSet = new Set(params.onlineModels.map((m) => m.name));
    const validManual = params.selectedModels
      .filter((m) => (onlineSet.size > 0 ? onlineSet.has(m) : Boolean(m.trim())))
      .slice(0, 5);
    if (validManual.length > 0) {
      payload.models = validManual;
    }
  }

  const submitRes = await fetchWithCorsFallback(
    `${AI_HORDE_API_URL}/generate/text/async`,
    {
      method: 'POST',
      headers,
      signal: params.signal,
      body: JSON.stringify(payload),
    },
    params.signal
  );

  if (!submitRes.ok) {
    throw await parseHordeHttpError(submitRes, 'submit');
  }

  const submitData = (await submitRes.json()) as { id?: string; message?: string };
  if (!submitData.id) {
    throw new Error(submitData.message || 'AI Horde did not return a request ID.');
  }

  const jobId = submitData.id;

  try {
    while (true) {
      await abortableDelay(2000, params.signal);

      const checkRes = await fetchWithCorsFallback(
        `${AI_HORDE_API_URL}/generate/text/check/${encodeURIComponent(jobId)}`,
        {
          method: 'GET',
          headers,
          signal: params.signal,
        },
        params.signal
      );

      if (!checkRes.ok) {
        if (checkRes.status === 404) {
          throw new Error('AI Horde request expired or was cancelled (HTTP 404).');
        }
        if (checkRes.status === 429 || checkRes.status === 503) {
          continue;
        }
        throw await parseHordeHttpError(checkRes, 'poll');
      }

      const checkData = (await checkRes.json()) as {
        done?: boolean;
        faulted?: boolean;
        is_possible?: boolean;
        queue_position?: number;
        wait_time?: number;
        processing?: number;
        waiting?: number;
        finished?: number;
      };

      if (checkData.faulted) {
        throw new Error('AI Horde worker faulted while processing this request. Please retry.');
      }

      if (checkData.is_possible === false) {
        throw new Error(
          'No online AI Horde worker currently satisfies the selected model or context length. Try enabling Auto-Select Best Model.'
        );
      }

      params.onProgress?.({
        queuePosition: checkData.queue_position ?? 0,
        waitTime: checkData.wait_time ?? 0,
        processing: checkData.processing ?? 0,
        waiting: checkData.waiting ?? 0,
        finished: checkData.finished ?? 0,
      });

      if (checkData.done) {
        break;
      }
    }

    const statusRes = await fetchWithCorsFallback(
      `${AI_HORDE_API_URL}/generate/text/status/${encodeURIComponent(jobId)}`,
      {
        method: 'GET',
        headers,
        signal: params.signal,
      },
      params.signal
    );

    if (!statusRes.ok) {
      throw await parseHordeHttpError(statusRes, 'status');
    }

    const statusData = (await statusRes.json()) as {
      generations?: Array<{ text?: string; model?: string }>;
    };
    const firstGen = statusData.generations?.[0];
    if (!firstGen || typeof firstGen.text !== 'string') {
      throw new Error('AI Horde returned an empty generation.');
    }

    return {
      text: cleanGeneratedOutput(firstGen.text),
      modelUsed: firstGen.model,
    };
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      await cancelHordeJob(jobId, params.apiKey);
    }
    throw err;
  }
}

/**
 * Summarizes the recent chat transcript via AI Horde for the Session Memory drawer.
 */
export async function summarizeChatWithHorde(params: {
  apiKey: string;
  autoSelectModel: boolean;
  selectedModels: string[];
  onlineModels: HordeModelInfo[];
  transcript: string;
  existingMemory?: string;
  language: ResponseLanguageMode;
}): Promise<string> {
  const sysPrompt =
    params.language === 'english'
      ? 'You are a concise RPG plot archivist. Summarize key plot events, character relationships, locations, and unresolved mysteries into compact bullet points (max 220 words).'
      : 'أنت مؤرّخ سردي دقيق. لخّص أهم أحداث القصة والعلاقات والمواقع والأسرار المعلّقة في نقاط موجزة ومنظمة باللغة العربية الفصحى (بحد أقصى 220 كلمة) كي لا ينسى الراوي أي تفصيل مهم.';

  const userPrompt = params.existingMemory?.trim()
    ? `Previous Memory:\n${params.existingMemory}\n\nRecent Transcript:\n${params.transcript}\n\nUpdate and merge into one cohesive summary.`
    : `Chat Transcript:\n${params.transcript}\n\nWrite a cohesive plot summary.`;

  const res = await generateHordeText({
    apiKey: params.apiKey,
    autoSelectModel: params.autoSelectModel,
    selectedModels: params.selectedModels,
    onlineModels: params.onlineModels,
    messages: [
      { role: 'system', content: sysPrompt },
      { role: 'user', content: userPrompt },
    ],
    sampling: {
      temperature: 0.35,
      topP: 0.9,
      topK: 40,
      repPen: 1.08,
      maxContextLength: 2048,
      maxLength: 280,
    },
  });

  return res.text;
}
