import {
  AppSettings,
  CharacterCard,
  ChatSession,
  FullBackupPayload,
  Lorebook,
  UserPersona,
} from '../types/models';
import { DEFAULT_SETTINGS, SEED_CHARACTERS, SEED_LOREBOOKS, SEED_PERSONAS } from './seedData';
import { PRESET_CHARACTERS, PRESET_LOREBOOKS, PRESET_PERSONAS } from './presetLibrary';
import { AI_HORDE_ANON_KEY, APP_VERSION } from '../config/version';

const DB_NAME = 'ai-roleplay-lorebook-engine-db';
const DB_VERSION = 2;

export type StoreName = 'characters' | 'personas' | 'lorebooks' | 'sessions' | 'settings' | 'meta';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('characters')) {
        db.createObjectStore('characters', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('personas')) {
        db.createObjectStore('personas', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('lorebooks')) {
        db.createObjectStore('lorebooks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getByIdFromStore<T>(storeName: StoreName, id: string): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore<T>(storeName: StoreName, item: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteFromStore(storeName: StoreName, id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function clearAndBulkPut<T>(storeName: StoreName, items: T[]): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const dbService = {
  async initializeIfEmpty(): Promise<{
    characters: CharacterCard[];
    personas: UserPersona[];
    lorebooks: Lorebook[];
    sessions: ChatSession[];
    settings: AppSettings;
  }> {
    let [characters, personas, lorebooks, sessions, settingsList] = await Promise.all([
      getAllFromStore<CharacterCard>('characters'),
      getAllFromStore<UserPersona>('personas'),
      getAllFromStore<Lorebook>('lorebooks'),
      getAllFromStore<ChatSession>('sessions'),
      getAllFromStore<AppSettings>('settings'),
    ]);

    if (settingsList.length === 0 && characters.length === 0 && personas.length === 0 && lorebooks.length === 0) {
      const initialChars = [...PRESET_CHARACTERS, ...SEED_CHARACTERS];
      const initialPersonas = [...PRESET_PERSONAS, ...SEED_PERSONAS];
      const initialLorebooks = [...PRESET_LOREBOOKS, ...SEED_LOREBOOKS];
      await Promise.all([
        clearAndBulkPut('characters', initialChars),
        clearAndBulkPut('personas', initialPersonas),
        clearAndBulkPut('lorebooks', initialLorebooks),
        putInStore('settings', DEFAULT_SETTINGS),
      ]);
      characters = initialChars;
      personas = initialPersonas;
      lorebooks = initialLorebooks;
      settingsList = [DEFAULT_SETTINGS];
    } else {
      // Non-destructive preset seeding on upgrade (e.g., v1.0 -> v1.1):
      // Only add preset records whose unique IDs are not already in IndexedDB.
      const existingCharIds = new Set(characters.map((c) => c.id));
      const existingPersonaIds = new Set(personas.map((p) => p.id));
      const existingLoreIds = new Set(lorebooks.map((l) => l.id));

      const missingChars = PRESET_CHARACTERS.filter((c) => !existingCharIds.has(c.id));
      const missingPersonas = PRESET_PERSONAS.filter((p) => !existingPersonaIds.has(p.id));
      const missingLore = PRESET_LOREBOOKS.filter((l) => !existingLoreIds.has(l.id));

      if (missingChars.length > 0 || missingPersonas.length > 0 || missingLore.length > 0) {
        await Promise.all([
          ...missingChars.map((c) => putInStore('characters', c)),
          ...missingPersonas.map((p) => putInStore('personas', p)),
          ...missingLore.map((l) => putInStore('lorebooks', l)),
        ]);
        characters = [...missingChars, ...characters];
        personas = [...missingPersonas, ...personas];
        lorebooks = [...missingLore, ...lorebooks];
      }
    }

    const rawSettings = (settingsList[0] ?? DEFAULT_SETTINGS) as unknown as Record<string, unknown>;
    let settingsChanged = settingsList.length === 0;

    // Non-destructive v1.6 migration: upgrade legacy Ollama settings cleanly to AI Horde defaults
    const legacySampling = ((rawSettings.sampling ?? {}) as unknown) as Record<string, unknown>;
    const migratedSampling = {
      temperature:
        typeof legacySampling.temperature === 'number'
          ? legacySampling.temperature
          : DEFAULT_SETTINGS.sampling.temperature,
      topP:
        typeof legacySampling.topP === 'number'
          ? legacySampling.topP
          : DEFAULT_SETTINGS.sampling.topP,
      topK:
        typeof legacySampling.topK === 'number'
          ? legacySampling.topK
          : DEFAULT_SETTINGS.sampling.topK,
      repPen:
        typeof legacySampling.repPen === 'number'
          ? legacySampling.repPen
          : typeof legacySampling.repeatPenalty === 'number'
            ? legacySampling.repeatPenalty
            : DEFAULT_SETTINGS.sampling.repPen,
      maxContextLength:
        typeof legacySampling.maxContextLength === 'number'
          ? legacySampling.maxContextLength
          : DEFAULT_SETTINGS.sampling.maxContextLength,
      maxLength:
        typeof legacySampling.maxLength === 'number'
          ? legacySampling.maxLength
          : DEFAULT_SETTINGS.sampling.maxLength,
    };

    if (
      !rawSettings.hordeApiKey ||
      typeof rawSettings.autoSelectModel !== 'boolean' ||
      !Array.isArray(rawSettings.selectedModels) ||
      typeof legacySampling.repPen !== 'number' ||
      typeof legacySampling.maxContextLength !== 'number' ||
      typeof legacySampling.maxLength !== 'number' ||
      'ollamaUrl' in rawSettings ||
      'selectedModel' in rawSettings
    ) {
      settingsChanged = true;
    }

    const settings: AppSettings = {
      id: 'global',
      uiLanguage: (rawSettings.uiLanguage as AppSettings['uiLanguage']) || DEFAULT_SETTINGS.uiLanguage,
      hordeApiKey:
        typeof rawSettings.hordeApiKey === 'string' && rawSettings.hordeApiKey.trim()
          ? rawSettings.hordeApiKey.trim()
          : AI_HORDE_ANON_KEY,
      autoSelectModel:
        typeof rawSettings.autoSelectModel === 'boolean' ? rawSettings.autoSelectModel : true,
      selectedModels: Array.isArray(rawSettings.selectedModels)
        ? (rawSettings.selectedModels as string[])
        : [],
      responseLanguage:
        (rawSettings.responseLanguage as AppSettings['responseLanguage']) ||
        DEFAULT_SETTINGS.responseLanguage,
      activePersonaId:
        typeof rawSettings.activePersonaId === 'string' && rawSettings.activePersonaId
          ? rawSettings.activePersonaId
          : DEFAULT_SETTINGS.activePersonaId,
      scanDepth:
        typeof rawSettings.scanDepth === 'number'
          ? rawSettings.scanDepth
          : DEFAULT_SETTINGS.scanDepth,
      lorebookTokenBudget:
        typeof rawSettings.lorebookTokenBudget === 'number'
          ? rawSettings.lorebookTokenBudget
          : DEFAULT_SETTINGS.lorebookTokenBudget,
      sampling: migratedSampling,
      gistSync:
        rawSettings.gistSync && typeof rawSettings.gistSync === 'object'
          ? (rawSettings.gistSync as AppSettings['gistSync'])
          : undefined,
    };

    if (settingsChanged) {
      await putInStore('settings', settings);
    }

    // Non-destructive v1.3 migration: backfill `universe` tag on built-in personas if empty
    const DEFAULT_UNIVERSE_MAP: Record<string, string> = {
      'persona-wessam': 'عام / قلعة الأوبسيديان (General / Obsidian Citadel)',
      preset_persona_wessam_naruto: 'عالم ناروتو (Naruto World)',
      preset_persona_marco_jjk: 'عالم جوجوتسو كايسن (Jujutsu Kaisen)',
      preset_persona_vesper_miraculous: 'عالم ميراكلس (Miraculous Paris)',
    };

    const backfillTasks: Promise<void>[] = [];
    personas = personas.map((p) => {
      const defaultUniverse = DEFAULT_UNIVERSE_MAP[p.id];
      if (defaultUniverse && (!p.universe || !p.universe.trim())) {
        const updated = { ...p, universe: defaultUniverse };
        backfillTasks.push(putInStore('personas', updated));
        return updated;
      }
      return p;
    });
    if (backfillTasks.length > 0) {
      await Promise.all(backfillTasks);
    }

    // Non-destructive v1.4 migration: refresh unmodified preset greetings to the upgraded v1.4 prose
    const PRESET_V1_TIMESTAMP = 1765152000000;
    const presetCharMap = new Map(PRESET_CHARACTERS.map((c) => [c.id, c]));
    const greetingSyncTasks: Promise<void>[] = [];
    characters = characters.map((c) => {
      const latestPreset = presetCharMap.get(c.id);
      if (
        latestPreset &&
        c.isPreset &&
        c.updatedAt === PRESET_V1_TIMESTAMP &&
        c.firstGreeting !== latestPreset.firstGreeting
      ) {
        const updated = { ...c, firstGreeting: latestPreset.firstGreeting };
        greetingSyncTasks.push(putInStore('characters', updated));
        return updated;
      }
      return c;
    });
    if (greetingSyncTasks.length > 0) {
      await Promise.all(greetingSyncTasks);
    }

    sessions.sort((a, b) => b.updatedAt - a.updatedAt);
    characters.sort((a, b) => b.updatedAt - a.updatedAt);
    personas.sort((a, b) => b.updatedAt - a.updatedAt);
    lorebooks.sort((a, b) => b.updatedAt - a.updatedAt);

    return { characters, personas, lorebooks, sessions, settings };
  },

  saveCharacter: (char: CharacterCard) => putInStore('characters', char),
  deleteCharacter: (id: string) => deleteFromStore('characters', id),

  savePersona: (persona: UserPersona) => putInStore('personas', persona),
  deletePersona: (id: string) => deleteFromStore('personas', id),

  saveLorebook: (book: Lorebook) => putInStore('lorebooks', book),
  deleteLorebook: (id: string) => deleteFromStore('lorebooks', id),

  saveSession: (session: ChatSession) => putInStore('sessions', session),
  deleteSession: (id: string) => deleteFromStore('sessions', id),

  saveSettings: (settings: AppSettings) => putInStore('settings', settings),

  async saveAutoSaveHandle(handle: unknown, fileName: string): Promise<void> {
    await putInStore('meta', {
      id: 'autosave_file_handle',
      handle,
      fileName,
      updatedAt: Date.now(),
    });
  },

  async getAutoSaveHandle(): Promise<{ handle: unknown; fileName: string } | null> {
    const rec = await getByIdFromStore<{ id: string; handle: unknown; fileName: string }>(
      'meta',
      'autosave_file_handle'
    );
    return rec ? { handle: rec.handle, fileName: rec.fileName } : null;
  },

  async clearAutoSaveHandle(): Promise<void> {
    await deleteFromStore('meta', 'autosave_file_handle');
  },

  /**
   * Restores or loads all built-in preset worlds, personas, and lorebooks by unique preset ID
   * without deleting or modifying any user-created records or existing chat sessions.
   */
  async restorePresetLibrary(): Promise<{
    characters: CharacterCard[];
    personas: UserPersona[];
    lorebooks: Lorebook[];
    addedCount: number;
  }> {
    const [characters, personas, lorebooks] = await Promise.all([
      getAllFromStore<CharacterCard>('characters'),
      getAllFromStore<UserPersona>('personas'),
      getAllFromStore<Lorebook>('lorebooks'),
    ]);

    const existingCharIds = new Set(characters.map((c) => c.id));
    const existingPersonaIds = new Set(personas.map((p) => p.id));
    const existingLoreIds = new Set(lorebooks.map((l) => l.id));

    let addedCount = 0;
    const tasks: Promise<void>[] = [];

    for (const preset of PRESET_CHARACTERS) {
      if (!existingCharIds.has(preset.id)) addedCount++;
      tasks.push(putInStore('characters', preset));
    }
    for (const preset of PRESET_PERSONAS) {
      if (!existingPersonaIds.has(preset.id)) addedCount++;
      tasks.push(putInStore('personas', preset));
    }
    for (const preset of PRESET_LOREBOOKS) {
      if (!existingLoreIds.has(preset.id)) addedCount++;
      tasks.push(putInStore('lorebooks', preset));
    }

    await Promise.all(tasks);

    const [nextChars, nextPersonas, nextLorebooks] = await Promise.all([
      getAllFromStore<CharacterCard>('characters'),
      getAllFromStore<UserPersona>('personas'),
      getAllFromStore<Lorebook>('lorebooks'),
    ]);

    nextChars.sort((a, b) => b.updatedAt - a.updatedAt);
    nextPersonas.sort((a, b) => b.updatedAt - a.updatedAt);
    nextLorebooks.sort((a, b) => b.updatedAt - a.updatedAt);

    return {
      characters: nextChars,
      personas: nextPersonas,
      lorebooks: nextLorebooks,
      addedCount,
    };
  },

  async exportAllData(): Promise<FullBackupPayload> {
    const [characters, personas, lorebooks, sessions, settingsList] = await Promise.all([
      getAllFromStore<CharacterCard>('characters'),
      getAllFromStore<UserPersona>('personas'),
      getAllFromStore<Lorebook>('lorebooks'),
      getAllFromStore<ChatSession>('sessions'),
      getAllFromStore<AppSettings>('settings'),
    ]);

    return {
      version: APP_VERSION,
      exportedAt: Date.now(),
      characters,
      personas,
      lorebooks,
      sessions,
      settings: settingsList[0] ?? DEFAULT_SETTINGS,
    };
  },

  async importAllData(payload: FullBackupPayload): Promise<void> {
    if (
      !Array.isArray(payload.characters) ||
      !Array.isArray(payload.personas) ||
      !Array.isArray(payload.lorebooks) ||
      !Array.isArray(payload.sessions)
    ) {
      throw new Error('Invalid backup structure');
    }

    await Promise.all([
      clearAndBulkPut('characters', payload.characters),
      clearAndBulkPut('personas', payload.personas),
      clearAndBulkPut('lorebooks', payload.lorebooks),
      clearAndBulkPut('sessions', payload.sessions),
      putInStore('settings', {
        ...DEFAULT_SETTINGS,
        ...(payload.settings || {}),
        id: 'global',
      }),
    ]);
  },
};
