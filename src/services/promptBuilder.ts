import {
  AssembledPrompt,
  CharacterCard,
  ChatMessage,
  Lorebook,
  ResponseLanguageMode,
  UserPersona,
} from '../types/models';
import { estimateTokens, scanLorebooks } from './lorebookScanner';

const ANTI_GODMODDING_BLOCK = `[CRITICAL ROLEPLAY RULES — ANTI-GODMODDING & SLOW-BURN]
- NEVER speak, think, feel, decide, or act on behalf of {{user}}.
- NEVER write dialogue or internal monologue for {{user}}.
- Describe only {{char}}'s actions, expressions, speech, and the surrounding environment's reactions.
- Maintain a natural, slow-burn pacing; allow {{user}} room to react and drive their own choices.`;

function getLanguageDirective(mode: ResponseLanguageMode): string {
  if (mode === 'fusha') {
    return `[LANGUAGE DIRECTIVE — STRICT MODERN STANDARD ARABIC (اللغة العربية الفصحى)]
- You MUST write ALL narration, sensory descriptions, internal thoughts, and character dialogue exclusively in eloquent, natural, grammatically sound Modern Standard Arabic (اللغة العربية الفصحى).
- Strictly FORBID colloquial Arabic dialects (اللهجات العامية) and strictly FORBID replying in English.
- Even if the Character Card, Persona, or Lorebook entries below contain English text, seamlessly translate and adapt all lore, names, and context into fluent Modern Standard Arabic prose.
- Use *asterisks* for actions/narration and «guillemets» or "quotes" for spoken dialogue.`;
  }
  if (mode === 'english') {
    return `[LANGUAGE DIRECTIVE — ENGLISH]
- Write all narration, sensory descriptions, and character dialogue in vivid, natural English.
- Use *asterisks* for actions/narration and "quotes" for spoken dialogue.`;
  }
  return `[LANGUAGE DIRECTIVE — MATCH USER INPUT]
- Dynamically mirror whichever language the user writes in (if the user writes in Arabic, reply in eloquent Modern Standard Arabic; if English, reply in English).`;
}

function replaceMacros(text: string, charName: string, userName: string): string {
  return text
    .replace(/\{\{char\}\}/gi, charName || 'Character')
    .replace(/\{\{user\}\}/gi, userName || 'User');
}

export interface BuildPromptOptions {
  character: CharacterCard;
  persona?: UserPersona;
  lorebooks: Lorebook[];
  activeLorebookIds: string[];
  messages: ChatMessage[];
  responseLanguage: ResponseLanguageMode;
  scanDepth: number;
  lorebookTokenBudget: number;
  sessionMemory?: string;
  authorsNote?: string;
  authorsNoteDepth?: number;
  isContinue?: boolean;
}

export function buildAssembledPrompt(opts: BuildPromptOptions): AssembledPrompt {
  const charName = opts.character.name || 'Character';
  const userName = opts.persona?.name || 'User';

  const triggeredEntries = scanLorebooks(
    opts.lorebooks,
    opts.activeLorebookIds,
    opts.messages,
    opts.scanDepth,
    opts.lorebookTokenBudget
  );

  const systemParts: string[] = [];
  systemParts.push(getLanguageDirective(opts.responseLanguage));

  if (opts.character.antiGodmodding) {
    systemParts.push(replaceMacros(ANTI_GODMODDING_BLOCK, charName, userName));
  }

  if (opts.character.systemRules.trim()) {
    systemParts.push(
      `[NARRATOR & SYSTEM RULES]\n${replaceMacros(opts.character.systemRules, charName, userName)}`
    );
  }

  const charDetails: string[] = [`Name: ${charName}`];
  if (opts.character.title.trim()) charDetails.push(`Title/Role: ${opts.character.title}`);
  if (opts.character.personality.trim()) {
    charDetails.push(
      `Personality & Lore:\n${replaceMacros(opts.character.personality, charName, userName)}`
    );
  }
  if (opts.character.scenario.trim()) {
    charDetails.push(
      `Current Scenario:\n${replaceMacros(opts.character.scenario, charName, userName)}`
    );
  }
  systemParts.push(`[CHARACTER / WORLD PROFILE]\n${charDetails.join('\n\n')}`);

  if (opts.persona) {
    const personaParts: string[] = [
      `Name: ${opts.persona.name}${opts.persona.pronouns ? ` (${opts.persona.pronouns})` : ''}`,
    ];
    if (opts.persona.publicDescription.trim()) {
      personaParts.push(
        `Public Appearance & Known Info:\n${replaceMacros(opts.persona.publicDescription, charName, userName)}`
      );
    }
    if (opts.persona.hiddenState.trim()) {
      personaParts.push(
        `[HIDDEN / LATENT STATE — DO NOT REVEAL PREMATURELY]:\n${replaceMacros(opts.persona.hiddenState, charName, userName)}\n(Characters in the world do NOT know this hidden state unless explicitly revealed in-story by {{user}}.)`
      );
    }
    systemParts.push(`[USER PERSONA (${userName})]\n${personaParts.join('\n')}`);
  }

  if (opts.character.exampleDialogs.trim()) {
    systemParts.push(
      `[EXAMPLE DIALOGUES]\n${replaceMacros(opts.character.exampleDialogs, charName, userName)}`
    );
  }

  if (opts.sessionMemory && opts.sessionMemory.trim()) {
    systemParts.push(
      `[SESSION MEMORY / LONG-TERM PLOT SUMMARY]\n${replaceMacros(opts.sessionMemory.trim(), charName, userName)}`
    );
  }

  const systemBaseText = systemParts.join('\n\n---\n\n');
  const systemTokens = estimateTokens(systemBaseText);

  let lorebookBlock = '';
  if (triggeredEntries.length > 0) {
    const loreLines = triggeredEntries.map(
      (t) =>
        `[${t.entry.tag} | ${t.entry.name}]\n${replaceMacros(t.entry.content, charName, userName)}`
    );
    lorebookBlock = `[ACTIVE WORLD LOREBOOK CONTEXT]\n${loreLines.join('\n\n')}`;
  }
  const lorebookTokens = estimateTokens(lorebookBlock);

  const finalSystemContent = lorebookBlock
    ? `${systemBaseText}\n\n---\n\n${lorebookBlock}`
    : systemBaseText;

  const payloadMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: finalSystemContent },
  ];

  let historyTokens = 0;
  const historyMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  for (const msg of opts.messages) {
    const text = replaceMacros(msg.content, charName, userName);
    historyTokens += estimateTokens(text);
    historyMessages.push({
      role: msg.role,
      content: text,
    });
  }

  // Inject Author's Note at configured depth (2-3 messages before the latest message)
  if (opts.authorsNote && opts.authorsNote.trim()) {
    const noteContent = `[AUTHOR'S NOTE / NARRATIVE STEERING]\n${replaceMacros(
      opts.authorsNote.trim(),
      charName,
      userName
    )}`;
    const noteTokens = estimateTokens(noteContent);
    historyTokens += noteTokens;

    const depth = Math.max(1, Math.min(opts.authorsNoteDepth ?? 2, historyMessages.length + 1));
    const insertIndex = Math.max(0, historyMessages.length - depth);
    historyMessages.splice(insertIndex, 0, {
      role: 'system',
      content: noteContent,
    });
  }

  payloadMessages.push(...historyMessages);

  if (opts.isContinue) {
    const continueDirective =
      opts.responseLanguage === 'fusha'
        ? 'أكمل السرد والحوار مباشرة من حيث توقفت دون تكرار ما سبق، مع الالتزام التام بالعربية الفصحى.'
        : 'Continue the narration and dialogue seamlessly from where you left off without repeating previous lines.';
    payloadMessages.push({
      role: 'user',
      content: `[SYSTEM: ${continueDirective}]`,
    });
    historyTokens += estimateTokens(continueDirective);
  }

  return {
    messages: payloadMessages,
    totalEstimatedTokens: systemTokens + lorebookTokens + historyTokens,
    systemTokens,
    lorebookTokens,
    historyTokens,
    triggeredEntries,
  };
}
