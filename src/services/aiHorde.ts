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

const RP_PRIORITY_KEYWORDS = [
  'gemma',
  'stheno',
  'magnum',
  'mythomax',
  'llama-3',
  'llama3',
  'mistral',
  'nemo',
  'qwen',
  'lumimaid',
  'rocinante',
  'cydonia',
  'fimbulvetr',
];

function getHordeHeaders(apiKey?: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    apikey: apiKey?.trim() || AI_HORDE_ANON_KEY,
    'Client-Agent': AI_HORDE_CLIENT_AGENT,
  };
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

/**
 * Checks AI Horde heartbeat and retrieves currently online text worker models.
 */
export async function checkHordeStatus(apiKey?: string): Promise<HordeStatusResult> {
  const headers = getHordeHeaders(apiKey);
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const [hbRes, modelsRes] = await Promise.all([
      fetch(`${AI_HORDE_API_URL}/status/heartbeat`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      }),
      fetch(`${AI_HORDE_API_URL}/status/models?type=text`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      }),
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
 * Selects the best currently online uncensored roleplay / multilingual models on AI Horde.
 */
export function selectBestRoleplayModels(onlineModels: HordeModelInfo[]): string[] {
  if (onlineModels.length === 0) return [];

  const prioritized = onlineModels.filter((m) => {
    const lower = m.name.toLowerCase();
    return RP_PRIORITY_KEYWORDS.some((kw) => lower.includes(kw));
  });

  if (prioritized.length > 0) {
    return prioritized.slice(0, 6).map((m) => m.name);
  }

  return onlineModels.slice(0, 6).map((m) => m.name);
}

/**
 * Formats chat messages into a clean ChatML prompt trimmed to fit maxContextLength.
 */
export function formatMessagesToHordePrompt(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  maxContextLength: number,
  maxResponseLength: number
): string {
  const tokenBudget = Math.max(512, maxContextLength - maxResponseLength - 128);
  const systemPrimary = messages[0]?.role === 'system' ? messages[0] : null;
  const rest = systemPrimary ? messages.slice(1) : messages;

  let usedTokens = systemPrimary ? estimateTokens(systemPrimary.content) + 12 : 0;
  const keptReversed: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];

  for (let i = rest.length - 1; i >= 0; i--) {
    const msg = rest[i];
    const t = estimateTokens(msg.content) + 10;
    if (usedTokens + t <= tokenBudget || keptReversed.length < 2) {
      usedTokens += t;
      keptReversed.push(msg);
    } else if (msg.role === 'system') {
      // Preserve Author's Note if injected mid-history
      keptReversed.push(msg);
    }
  }

  const ordered = [
    ...(systemPrimary ? [systemPrimary] : []),
    ...keptReversed.reverse(),
  ];

  const blocks = ordered.map(
    (m) => `<|im_start|>${m.role}\n${m.content.trim()}<|im_end|>`
  );
  blocks.push('<|im_start|>assistant\n');
  return blocks.join('\n');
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
    await fetch(`${AI_HORDE_API_URL}/generate/text/status/${encodeURIComponent(jobId)}`, {
      method: 'DELETE',
      headers: getHordeHeaders(apiKey),
    });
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
  const prompt = formatMessagesToHordePrompt(
    params.messages,
    params.sampling.maxContextLength,
    params.sampling.maxLength
  );

  let targetModels: string[] = [];
  if (params.autoSelectModel) {
    targetModels = selectBestRoleplayModels(params.onlineModels);
  } else {
    const onlineSet = new Set(params.onlineModels.map((m) => m.name));
    const stillOnline = params.selectedModels.filter((m) =>
      onlineSet.size > 0 ? onlineSet.has(m) : true
    );
    targetModels =
      stillOnline.length > 0 ? stillOnline : selectBestRoleplayModels(params.onlineModels);
  }

  const payload: Record<string, unknown> = {
    prompt,
    params: {
      temperature: params.sampling.temperature,
      top_p: params.sampling.topP,
      top_k: params.sampling.topK,
      rep_pen: params.sampling.repPen,
      max_context_length: params.sampling.maxContextLength,
      max_length: params.sampling.maxLength,
      singleline: false,
      stop_sequence: ['<|im_end|>', '<|im_start|>', '\nUser:', '\nالمستخدم:'],
    },
    nsfw: true,
    censor_nsfw: false,
    trusted_workers: false,
    slow_workers: true,
  };

  if (targetModels.length > 0) {
    payload.models = targetModels;
  }

  const submitRes = await fetch(`${AI_HORDE_API_URL}/generate/text/async`, {
    method: 'POST',
    headers,
    signal: params.signal,
    body: JSON.stringify(payload),
  });

  if (!submitRes.ok) {
    const errBody = await submitRes.text().catch(() => '');
    throw new Error(`AI Horde submit error (${submitRes.status}): ${errBody || submitRes.statusText}`);
  }

  const submitData = (await submitRes.json()) as { id?: string; message?: string };
  if (!submitData.id) {
    throw new Error(submitData.message || 'AI Horde did not return a request ID.');
  }

  const jobId = submitData.id;

  try {
    // Poll every 2000ms until done or faulted
    while (true) {
      await abortableDelay(2000, params.signal);

      const checkRes = await fetch(
        `${AI_HORDE_API_URL}/generate/text/check/${encodeURIComponent(jobId)}`,
        {
          method: 'GET',
          headers,
          signal: params.signal,
        }
      );

      if (!checkRes.ok) {
        if (checkRes.status === 404) {
          throw new Error('AI Horde request expired or was cancelled.');
        }
        continue;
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
        throw new Error('AI Horde worker faulted while processing this request.');
      }

      if (checkData.is_possible === false) {
        throw new Error(
          'No online AI Horde worker currently satisfies the selected model or context length.'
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

    const statusRes = await fetch(
      `${AI_HORDE_API_URL}/generate/text/status/${encodeURIComponent(jobId)}`,
      {
        method: 'GET',
        headers,
        signal: params.signal,
      }
    );

    if (!statusRes.ok) {
      const errBody = await statusRes.text().catch(() => '');
      throw new Error(`AI Horde status error (${statusRes.status}): ${errBody || statusRes.statusText}`);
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
      maxContextLength: 4096,
      maxLength: 320,
    },
  });

  return res.text;
}
