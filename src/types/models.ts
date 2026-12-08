export type UILanguage = 'ar' | 'en';
export type ResponseLanguageMode = 'fusha' | 'english' | 'match';
export type ActiveTab = 'chat' | 'library' | 'characters' | 'personas' | 'lorebooks' | 'settings';

export type LorebookTag =
  | 'Character'
  | 'Location'
  | 'Magic'
  | 'Faction'
  | 'Lore'
  | 'Secret'
  | 'World'
  | 'Relationship'
  | 'Item';

export interface QuickShortcut {
  id: string;
  label: string;
  content: string;
}

export interface CharacterCard {
  id: string;
  name: string;
  title: string;
  avatar: string; // Base64 DataURL or empty
  systemRules: string;
  antiGodmodding: boolean;
  personality: string;
  scenario: string;
  firstGreeting: string;
  alternateGreetings?: string[];
  exampleDialogs: string;
  linkedLorebookIds: string[];
  recommendedPersonaId?: string;
  shortcuts: QuickShortcut[];
  isPreset?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface UserPersona {
  id: string;
  name: string;
  pronouns: string;
  universe?: string;
  avatar: string;
  publicDescription: string;
  hiddenState: string;
  isPreset?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface LorebookEntry {
  id: string;
  name: string;
  tag: LorebookTag;
  keys: string[];
  content: string;
  enabled: boolean;
}

export interface Lorebook {
  id: string;
  name: string;
  description: string;
  entries: LorebookEntry[];
  isPreset?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  swipes?: string[];
  activeSwipeIndex?: number;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  characterId: string;
  personaId: string;
  activeLorebookIds: string[];
  responseLanguage: ResponseLanguageMode;
  messages: ChatMessage[];
  sessionMemory?: string;
  authorsNote?: string;
  authorsNoteDepth?: number;
  createdAt: number;
  updatedAt: number;
}

export interface SamplingSettings {
  temperature: number;
  topP: number;
  topK: number;
  repPen: number;
  maxContextLength: number;
  maxLength: number;
}

export interface GistSyncConfig {
  token: string;
  gistId: string;
  enabled: boolean;
  lastSyncedAt?: number;
}

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'needs_permission';

export interface AppSettings {
  id: 'global';
  uiLanguage: UILanguage;
  hordeApiKey: string;
  autoSelectModel: boolean;
  selectedModels: string[];
  responseLanguage: ResponseLanguageMode;
  activePersonaId: string;
  scanDepth: number;
  lorebookTokenBudget: number;
  sampling: SamplingSettings;
  gistSync?: GistSyncConfig;
}

export type HordeConnectionStatus = 'checking' | 'connected' | 'disconnected';

export interface HordeModelInfo {
  name: string;
  count: number;
  queued: number;
  eta: number;
  jobs: number;
  performance: number;
}

export interface HordeQueueProgress {
  queuePosition: number;
  waitTime: number;
  processing: number;
  waiting: number;
  finished: number;
}

export interface TriggeredLoreEntry {
  lorebookId: string;
  lorebookName: string;
  entry: LorebookEntry;
  matchedKeys: string[];
  estimatedTokens: number;
}

export interface AssembledPrompt {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  totalEstimatedTokens: number;
  systemTokens: number;
  lorebookTokens: number;
  historyTokens: number;
  triggeredEntries: TriggeredLoreEntry[];
}

export interface FullBackupPayload {
  version: string;
  exportedAt: number;
  characters: CharacterCard[];
  personas: UserPersona[];
  lorebooks: Lorebook[];
  sessions: ChatSession[];
  settings: AppSettings;
}
