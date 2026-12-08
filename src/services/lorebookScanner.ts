import { ChatMessage, Lorebook, TriggeredLoreEntry } from '../types/models';

/**
 * Strips Arabic diacritics (Tashkeel), normalizes Alef variants (أ إ آ -> ا),
 * Alif Maksura (ى -> ي), and Ta Marbuta (ة -> ه), plus lowercases Latin characters.
 */
export function normalizeArabicAndText(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // Strip Tashkeel & Tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase();
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  // Conservative estimate accommodating both Arabic UTF-8 and English words
  return Math.ceil(text.length / 3.2);
}

export function scanLorebooks(
  lorebooks: Lorebook[],
  activeLorebookIds: string[],
  messages: ChatMessage[],
  scanDepth: number,
  tokenBudget: number
): TriggeredLoreEntry[] {
  const activeBooks = lorebooks.filter((lb) => activeLorebookIds.includes(lb.id));
  if (activeBooks.length === 0) return [];

  const recentMessages = messages.slice(-Math.max(1, scanDepth));
  const combinedRaw = recentMessages.map((m) => m.content).join('\n');
  const normalizedHaystack = normalizeArabicAndText(combinedRaw);

  const triggered: TriggeredLoreEntry[] = [];
  let usedTokens = 0;

  for (const book of activeBooks) {
    for (const entry of book.entries) {
      if (!entry.enabled || !entry.content.trim()) continue;

      const matchedKeys: string[] = [];
      for (const rawKey of entry.keys) {
        const cleanKey = rawKey.trim();
        if (!cleanKey) continue;
        const normalizedKey = normalizeArabicAndText(cleanKey);
        if (normalizedKey && normalizedHaystack.includes(normalizedKey)) {
          matchedKeys.push(cleanKey);
        }
      }

      if (matchedKeys.length > 0) {
        const entryTokens = estimateTokens(`[${entry.tag}: ${entry.name}]\n${entry.content}`);
        if (usedTokens + entryTokens <= tokenBudget) {
          usedTokens += entryTokens;
          triggered.push({
            lorebookId: book.id,
            lorebookName: book.name,
            entry,
            matchedKeys,
            estimatedTokens: entryTokens,
          });
        }
      }
    }
  }

  return triggered;
}
