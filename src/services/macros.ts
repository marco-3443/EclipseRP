import { ResponseLanguageMode, UILanguage } from '../types/models';

/**
 * Extracts a clean display name from bilingual names formatted as "Arabic | English".
 */
export function getCleanDisplayName(
  rawName: string | undefined,
  lang: ResponseLanguageMode | UILanguage = 'fusha',
  fallback = 'User'
): string {
  const trimmed = (rawName || '').trim();
  if (!trimmed) return fallback;

  if (trimmed.includes('|')) {
    const [first, second] = trimmed.split('|').map((part) => part.trim());
    if (lang === 'english' || lang === 'en') {
      return second || first || fallback;
    }
    return first || second || fallback;
  }

  return trimmed;
}

/**
 * Replaces all {{user}} and {{char}} template macros (case-insensitive)
 * with clean display names so raw braces never leak into UI or prompts.
 */
export function resolveMacros(
  text: string,
  charName: string,
  userName: string
): string {
  if (!text) return '';
  return text
    .replace(/\{\{\s*char\s*\}\}/gi, charName || 'Character')
    .replace(/\{\{\s*user\s*\}\}/gi, userName || 'User');
}
