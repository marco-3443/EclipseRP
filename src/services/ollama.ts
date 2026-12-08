import { PREFERRED_MODEL_ID } from '../config/version';
import { OllamaConnectionStatus, OllamaModelInfo, SamplingSettings } from '../types/models';

export interface OllamaCheckResult {
  status: OllamaConnectionStatus;
  models: OllamaModelInfo[];
  resolvedModel: string;
  usedPreferred: boolean;
  usedFallback: boolean;
  errorMessage?: string;
}

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '') || 'http://localhost:11434';
}

export function resolveAutoModel(
  models: OllamaModelInfo[],
  savedModel?: string
): { resolvedModel: string; usedPreferred: boolean; usedFallback: boolean } {
  if (models.length === 0) {
    return {
      resolvedModel: savedModel || PREFERRED_MODEL_ID,
      usedPreferred: false,
      usedFallback: false,
    };
  }

  const preferredLower = PREFERRED_MODEL_ID.toLowerCase();
  const preferredBase = 'l3-8b-stheno-v3.2';

  // 1. Exact or partial match for PREFERRED_MODEL_ID
  const exactPreferred = models.find((m) => m.name.toLowerCase() === preferredLower);
  if (exactPreferred) {
    return { resolvedModel: exactPreferred.name, usedPreferred: true, usedFallback: false };
  }

  const partialPreferred = models.find(
    (m) =>
      m.name.toLowerCase().includes(preferredLower) ||
      m.name.toLowerCase().includes(preferredBase)
  );
  if (partialPreferred) {
    return { resolvedModel: partialPreferred.name, usedPreferred: true, usedFallback: false };
  }

  // 2. If user has a saved model that IS currently installed, keep it
  if (savedModel) {
    const savedInstalled = models.find((m) => m.name === savedModel);
    if (savedInstalled) {
      return { resolvedModel: savedInstalled.name, usedPreferred: false, usedFallback: false };
    }
  }

  // 3. Fallback to first installed model
  return {
    resolvedModel: models[0].name,
    usedPreferred: false,
    usedFallback: true,
  };
}

export async function checkOllamaConnection(
  baseUrl: string,
  savedModel?: string
): Promise<OllamaCheckResult> {
  const endpoint = `${normalizeBaseUrl(baseUrl)}/api/tags`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(endpoint, {
      method: 'GET',
      mode: 'cors',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        status: 'disconnected',
        models: [],
        resolvedModel: savedModel || PREFERRED_MODEL_ID,
        usedPreferred: false,
        usedFallback: false,
        errorMessage: `HTTP ${res.status} ${res.statusText}`,
      };
    }

    const data = (await res.json()) as { models?: OllamaModelInfo[] };
    const models = Array.isArray(data.models) ? data.models : [];
    const { resolvedModel, usedPreferred, usedFallback } = resolveAutoModel(models, savedModel);

    return {
      status: 'connected',
      models,
      resolvedModel,
      usedPreferred,
      usedFallback,
    };
  } catch (err) {
    const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const message = err instanceof Error ? err.message : String(err);
    // Browser fetch throws TypeError on CORS block or connection refused
    const likelyCors =
      isHttpsPage ||
      message.toLowerCase().includes('cors') ||
      message.toLowerCase().includes('failed to fetch') ||
      message.toLowerCase().includes('networkerror');

    return {
      status: likelyCors ? 'cors_blocked' : 'disconnected',
      models: [],
      resolvedModel: savedModel || PREFERRED_MODEL_ID,
      usedPreferred: false,
      usedFallback: false,
      errorMessage: message,
    };
  }
}

export interface StreamChatParams {
  baseUrl: string;
  model: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  sampling: SamplingSettings;
  signal: AbortSignal;
  onToken: (token: string, fullText: string) => void;
}

export async function streamOllamaChat(params: StreamChatParams): Promise<string> {
  const endpoint = `${normalizeBaseUrl(params.baseUrl)}/api/chat`;
  const response = await fetch(endpoint, {
    method: 'POST',
    mode: 'cors',
    headers: {
      'Content-Type': 'application/json',
    },
    signal: params.signal,
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      stream: true,
      options: {
        temperature: params.sampling.temperature,
        top_p: params.sampling.topP,
        top_k: params.sampling.topK,
        repeat_penalty: params.sampling.repeatPenalty,
        num_ctx: params.sampling.numCtx,
        num_predict: params.sampling.numPredict,
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    throw new Error(`Ollama API error (${response.status}): ${errBody || response.statusText}`);
  }

  if (!response.body) {
    throw new Error('ReadableStream not supported in this browser response.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const parsed = JSON.parse(trimmed) as {
          message?: { content?: string };
          done?: boolean;
          error?: string;
        };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        const chunk = parsed.message?.content ?? '';
        if (chunk) {
          fullText += chunk;
          params.onToken(chunk, fullText);
        }
      } catch (e) {
        if (e instanceof SyntaxError) {
          // Partial JSON line; ignore
        } else {
          throw e;
        }
      }
    }
  }

  if (buffer.trim()) {
    try {
      const parsed = JSON.parse(buffer.trim()) as { message?: { content?: string } };
      const chunk = parsed.message?.content ?? '';
      if (chunk) {
        fullText += chunk;
        params.onToken(chunk, fullText);
      }
    } catch {
      // Ignore trailing partial chunk
    }
  }

  return fullText;
}

export async function summarizeChatWithOllama(params: {
  baseUrl: string;
  model: string;
  transcript: string;
  existingMemory?: string;
  language: 'fusha' | 'english' | 'match';
}): Promise<string> {
  const endpoint = `${normalizeBaseUrl(params.baseUrl)}/api/chat`;
  const sysPrompt =
    params.language === 'english'
      ? 'You are a concise RPG plot archivist. Summarize the key plot events, character relationships, locations, and unresolved mysteries into a compact bullet-point memory log (max 250 words) so an AI narrator can remember everything.'
      : 'أنت مؤرّخ سردي دقيق. لخّص أهم أحداث القصة والعلاقات والمواقع والأسرار المعلّقة في نقاط موجزة ومنظمة باللغة العربية الفصحى (بحد أقصى 250 كلمة) كي لا ينسى الراوي أي تفصيل مهم في الجلسات الطويلة.';

  const userPrompt = params.existingMemory?.trim()
    ? `Previous Memory:\n${params.existingMemory}\n\nRecent Chat Transcript:\n${params.transcript}\n\nUpdate and merge into a single cohesive summary.`
    : `Chat Transcript:\n${params.transcript}\n\nWrite a cohesive plot summary.`;

  const res = await fetch(endpoint, {
    method: 'POST',
    mode: 'cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: params.model,
      stream: false,
      messages: [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: userPrompt },
      ],
      options: {
        temperature: 0.35,
        num_predict: 512,
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Ollama summarize error (${res.status}): ${errBody || res.statusText}`);
  }

  const data = (await res.json()) as { message?: { content?: string } };
  return (data.message?.content ?? '').trim();
}
