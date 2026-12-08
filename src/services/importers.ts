import { CharacterCard, Lorebook, LorebookEntry, LorebookTag, QuickShortcut } from '../types/models';

const VALID_TAGS: LorebookTag[] = [
  'Character',
  'Location',
  'Magic',
  'Faction',
  'Lore',
  'Secret',
  'World',
  'Relationship',
  'Item',
];

function inferTagFromHeading(heading: string, body: string): LorebookTag {
  const combined = `${heading} ${body}`.toLowerCase();
  if (/location|place|city|castle|قلعة|موقع|مدينة|مكان/.test(combined)) return 'Location';
  if (/magic|jutsu|spell|technique|سحر|تقنية|قدرة|جوتسو/.test(combined)) return 'Magic';
  if (/faction|clan|guild|عشيرة|فصيل|منظمة/.test(combined)) return 'Faction';
  if (/secret|hidden|سر|خفي/.test(combined)) return 'Secret';
  if (/item|weapon|sword|artifact|سلاح|أداة|غرض|نصل/.test(combined)) return 'Item';
  if (/character|person|شخصية/.test(combined)) return 'Character';
  if (/relationship|علاقة/.test(combined)) return 'Relationship';
  return 'Lore';
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Parses an Obsidian Markdown (.md) note into Lorebook entries by splitting on # / ## / ### headings
 * and extracting bullet-list keys or heading titles.
 */
export function parseObsidianMarkdownToEntries(markdownText: string, fileName: string): LorebookEntry[] {
  const lines = markdownText.replace(/\r\n/g, '\n').split('\n');
  const sections: Array<{ title: string; bodyLines: string[] }> = [];

  let currentTitle = fileName.replace(/\.md$/i, '');
  let currentBody: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      if (currentBody.join('\n').trim()) {
        sections.push({ title: currentTitle, bodyLines: currentBody });
      }
      currentTitle = headingMatch[2].trim();
      currentBody = [];
    } else {
      currentBody.push(line);
    }
  }

  if (currentBody.join('\n').trim()) {
    sections.push({ title: currentTitle, bodyLines: currentBody });
  }

  const entries: LorebookEntry[] = [];
  for (const sec of sections) {
    const rawBody = sec.bodyLines.join('\n').trim();
    if (!rawBody) continue;

    // Extract keys from explicit "Keys:" / "كلمات:" line if present, plus heading title words
    const keysSet = new Set<string>([sec.title]);
    const keyLineMatch = rawBody.match(/(?:keys|keywords|tags|كلمات|وسوم)\s*:\s*(.+)/i);
    if (keyLineMatch) {
      keyLineMatch[1]
        .split(/[,،]+/)
        .map((k) => k.trim())
        .filter(Boolean)
        .forEach((k) => keysSet.add(k));
    }

    // Also extract bolded terms **Term** as trigger keys
    const boldMatches = rawBody.matchAll(/\*\*([^*]{2,40})\*\*/g);
    for (const m of boldMatches) {
      keysSet.add(m[1].trim());
    }

    entries.push({
      id: makeId('entry'),
      name: sec.title,
      tag: inferTagFromHeading(sec.title, rawBody),
      keys: Array.from(keysSet),
      content: rawBody,
      enabled: true,
    });
  }

  return entries;
}

/**
 * Parses a JSON Lorebook file (supports native format or SillyTavern/WorldInfo JSON).
 */
export function parseJsonToLorebook(jsonText: string, fallbackName: string): Lorebook {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const now = Date.now();

  if (Array.isArray(parsed.entries)) {
    const entries: LorebookEntry[] = parsed.entries.map((item: unknown) => {
      const e = (item || {}) as Record<string, unknown>;
      const tagCandidate = String(e.tag || 'Lore') as LorebookTag;
      return {
        id: typeof e.id === 'string' && e.id ? e.id : makeId('entry'),
        name: String(e.name || e.comment || 'Untitled Entry'),
        tag: VALID_TAGS.includes(tagCandidate) ? tagCandidate : 'Lore',
        keys: Array.isArray(e.keys)
          ? e.keys.map((k) => String(k).trim()).filter(Boolean)
          : Array.isArray(e.key)
            ? e.key.map((k) => String(k).trim()).filter(Boolean)
            : [],
        content: String(e.content || ''),
        enabled: e.enabled !== false && e.disable !== true,
      };
    });

    return {
      id: makeId('lore'),
      name: String(parsed.name || fallbackName.replace(/\.json$/i, '')),
      description: String(parsed.description || ''),
      entries,
      createdAt: now,
      updatedAt: now,
    };
  }

  // SillyTavern World Info object map format: { entries: { "0": { key: [], comment, content } } }
  if (parsed.entries && typeof parsed.entries === 'object') {
    const entriesObj = parsed.entries as Record<string, Record<string, unknown>>;
    const entries: LorebookEntry[] = Object.values(entriesObj).map((e) => ({
      id: makeId('entry'),
      name: String(e.comment || e.name || 'Imported Entry'),
      tag: 'Lore',
      keys: Array.isArray(e.key)
        ? e.key.map((k) => String(k).trim()).filter(Boolean)
        : Array.isArray(e.keys)
          ? e.keys.map((k) => String(k).trim()).filter(Boolean)
          : [],
      content: String(e.content || ''),
      enabled: e.disable !== true && e.enabled !== false,
    }));

    return {
      id: makeId('lore'),
      name: String(parsed.name || fallbackName.replace(/\.json$/i, '')),
      description: String(parsed.description || ''),
      entries,
      createdAt: now,
      updatedAt: now,
    };
  }

  throw new Error('Unsupported Lorebook JSON format');
}

function decodeBase64Utf8(base64Str: string): string {
  const cleaned = base64Str.replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * Pure client-side PNG chunk parser that extracts the Tavern/Chub V2 `chara` tEXt chunk.
 */
function extractCharaJsonFromPng(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const pngSig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < pngSig.length; i++) {
    if (bytes[i] !== pngSig[i]) {
      throw new Error('Invalid PNG file signature');
    }
  }

  const view = new DataView(buffer);
  const asciiDecoder = new TextDecoder('latin1');
  let offset = 8;

  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const chunkType = asciiDecoder.decode(bytes.subarray(offset + 4, offset + 8));
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;

    if (dataEnd > bytes.length) break;

    if (chunkType === 'tEXt') {
      const chunkBytes = bytes.subarray(dataStart, dataEnd);
      const nullIdx = chunkBytes.indexOf(0);
      if (nullIdx !== -1) {
        const keyword = asciiDecoder.decode(chunkBytes.subarray(0, nullIdx));
        if (keyword.toLowerCase() === 'chara') {
          const textValue = asciiDecoder.decode(chunkBytes.subarray(nullIdx + 1));
          return decodeBase64Utf8(textValue);
        }
      }
    }

    if (chunkType === 'IEND') break;
    offset = dataEnd + 4; // Skip 4-byte CRC
  }

  throw new Error('No Tavern/Chub `chara` metadata chunk found in PNG');
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function normalizeImportedCharacter(
  raw: Record<string, unknown>,
  fallbackName: string,
  avatarDataUrl = ''
): CharacterCard {
  const now = Date.now();
  // Character Card V2 wraps fields inside `data`; V1 / native format keeps them at root
  const d =
    raw.data && typeof raw.data === 'object'
      ? (raw.data as Record<string, unknown>)
      : raw;

  const name = String(d.name || fallbackName || 'Imported Character').trim();
  const title = String(d.title || d.creator_notes || '').trim().slice(0, 140);
  const description = String(d.description || '').trim();
  const personalityRaw = String(d.personality || '').trim();
  const combinedPersonality = [description, personalityRaw]
    .filter(Boolean)
    .join(description && personalityRaw ? '\n\n' : '');

  const scenario = String(d.scenario || '').trim();
  const firstGreeting = String(d.first_mes || d.firstGreeting || '').trim();
  const altRaw = Array.isArray(d.alternate_greetings)
    ? d.alternate_greetings
    : Array.isArray(d.alternateGreetings)
      ? d.alternateGreetings
      : [];
  const alternateGreetings = altRaw
    .map((g) => String(g || '').trim())
    .filter(Boolean);

  const exampleDialogs = String(d.mes_example || d.exampleDialogs || '').trim();
  const systemRules = String(d.system_prompt || d.systemRules || d.post_history_instructions || '').trim();

  const shortcuts: QuickShortcut[] = Array.isArray(d.shortcuts)
    ? d.shortcuts.map((s: unknown) => {
        const sc = (s || {}) as Record<string, unknown>;
        return {
          id: typeof sc.id === 'string' && sc.id ? sc.id : makeId('sc'),
          label: String(sc.label || ''),
          content: String(sc.content || ''),
        };
      })
    : [];

  return {
    id: makeId('char'),
    name,
    title,
    avatar: avatarDataUrl || (typeof d.avatar === 'string' && d.avatar.startsWith('data:') ? d.avatar : ''),
    systemRules,
    antiGodmodding: d.antiGodmodding !== false,
    personality: combinedPersonality,
    scenario,
    firstGreeting,
    alternateGreetings,
    exampleDialogs,
    linkedLorebookIds: Array.isArray(d.linkedLorebookIds)
      ? d.linkedLorebookIds.map((id) => String(id))
      : [],
    shortcuts,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Parses a Character Card from either a V2/V1 `.json` file or a Tavern/Chub `.png` card.
 */
export async function parseCharacterCardFile(file: File): Promise<CharacterCard> {
  const lowerName = file.name.toLowerCase();
  const fallbackName = file.name.replace(/\.(json|png)$/i, '');

  if (lowerName.endsWith('.png') || file.type === 'image/png') {
    const buffer = await file.arrayBuffer();
    const jsonText = extractCharaJsonFromPng(buffer);
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const avatarDataUrl = await fileToDataUrl(file);
    return normalizeImportedCharacter(parsed, fallbackName, avatarDataUrl);
  }

  const text = await file.text();
  const parsed = JSON.parse(text) as Record<string, unknown>;
  return normalizeImportedCharacter(parsed, fallbackName);
}
