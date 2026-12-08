import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Languages,
  Library,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { APP_VERSION } from './config/version';
import { dbService } from './db/indexedDb';
import { DEFAULT_SETTINGS } from './db/seedData';
import { translations } from './i18n/translations';
import { checkOllamaConnection } from './services/ollama';
import {
  ActiveTab,
  AppSettings,
  CharacterCard,
  ChatSession,
  FullBackupPayload,
  Lorebook,
  OllamaConnectionStatus,
  OllamaModelInfo,
  UserPersona,
} from './types/models';
import { CharactersView } from './components/CharactersView';
import { ChatView } from './components/ChatView';
import { CorsModal } from './components/CorsModal';
import { EclipseLogo } from './components/EclipseLogo';
import { LibraryView } from './components/LibraryView';
import { LorebooksView } from './components/LorebooksView';
import { PersonasView } from './components/PersonasView';
import { SettingsView } from './components/SettingsView';

function buildInitialGreetingMessages(char: CharacterCard, timestamp: number) {
  const greetings = [
    char.firstGreeting?.trim(),
    ...(char.alternateGreetings ?? []).map((g) => g.trim()),
  ].filter((g): g is string => Boolean(g));

  if (greetings.length === 0) return [];
  return [
    {
      id: `msg-${timestamp}-init`,
      role: 'assistant' as const,
      content: greetings[0],
      swipes: greetings,
      activeSwipeIndex: 0,
      timestamp,
    },
  ];
}

export const App: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [characters, setCharacters] = useState<CharacterCard[]>([]);
  const [personas, setPersonas] = useState<UserPersona[]>([]);
  const [lorebooks, setLorebooks] = useState<Lorebook[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [editingCharacterId, setEditingCharacterId] = useState<string | undefined>(undefined);

  // Ollama live status
  const [ollamaStatus, setOllamaStatus] = useState<OllamaConnectionStatus>('checking');
  const [ollamaModels, setOllamaModels] = useState<OllamaModelInfo[]>([]);
  const [ollamaError, setOllamaError] = useState<string | undefined>(undefined);
  const [usedPreferred, setUsedPreferred] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const [corsModalOpen, setCorsModalOpen] = useState(false);

  // Mobile drawers
  const [navOpenMobile, setNavOpenMobile] = useState(false);
  const [drawerOpenMobile, setDrawerOpenMobile] = useState(false);

  const t = translations[settings.uiLanguage];

  // Sync document dir and lang
  useEffect(() => {
    document.documentElement.dir = settings.uiLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.uiLanguage;
  }, [settings.uiLanguage]);

  const refreshOllama = useCallback(
    async (currentSettings?: AppSettings) => {
      const target = currentSettings ?? settings;
      setOllamaStatus('checking');
      const res = await checkOllamaConnection(target.ollamaUrl, target.selectedModel);
      setOllamaStatus(res.status);
      setOllamaModels(res.models);
      setOllamaError(res.errorMessage);
      setUsedPreferred(res.usedPreferred);
      setUsedFallback(res.usedFallback);

      if (res.status === 'connected' && res.resolvedModel && res.resolvedModel !== target.selectedModel) {
        const updated = { ...target, selectedModel: res.resolvedModel };
        setSettings(updated);
        await dbService.saveSettings(updated);
      }
    },
    [settings]
  );

  // Initial IndexedDB hydration + Ollama auto-bind
  useEffect(() => {
    (async () => {
      const data = await dbService.initializeIfEmpty();
      setCharacters(data.characters);
      setPersonas(data.personas);
      setLorebooks(data.lorebooks);
      setSessions(data.sessions);
      setSettings(data.settings);

      if (data.sessions.length > 0) {
        setActiveSessionId(data.sessions[0].id);
      } else if (data.characters.length > 0) {
        // Create initial session with the first character so user lands directly in RP
        const char = data.characters[0];
        const now = Date.now();
        const recommendedPersona =
          char.recommendedPersonaId && data.personas.some((p) => p.id === char.recommendedPersonaId)
            ? char.recommendedPersonaId
            : data.settings.activePersonaId || data.personas[0]?.id || '';
        const initialSession: ChatSession = {
          id: `sess-${now}`,
          title: char.name,
          characterId: char.id,
          personaId: recommendedPersona,
          activeLorebookIds: [...char.linkedLorebookIds],
          responseLanguage: data.settings.responseLanguage,
          messages: buildInitialGreetingMessages(char, now),
          sessionMemory: '',
          authorsNote: '',
          authorsNoteDepth: 2,
          createdAt: now,
          updatedAt: now,
        };
        await dbService.saveSession(initialSession);
        setSessions([initialSession]);
        setActiveSessionId(initialSession.id);
      }

      setReady(true);
      await refreshOllama(data.settings);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateSettings = async (next: AppSettings) => {
    setSettings(next);
    await dbService.saveSettings(next);
  };

  const toggleUiLanguage = async () => {
    const nextLang = settings.uiLanguage === 'ar' ? 'en' : 'ar';
    await handleUpdateSettings({ ...settings, uiLanguage: nextLang });
  };

  const handleStartChatWith = async (char: CharacterCard) => {
    const now = Date.now();
    const recommendedPersona =
      char.recommendedPersonaId && personas.some((p) => p.id === char.recommendedPersonaId)
        ? char.recommendedPersonaId
        : settings.activePersonaId || personas[0]?.id || '';

    const newSession: ChatSession = {
      id: `sess-${now}-${Math.random().toString(36).slice(2, 5)}`,
      title: char.name,
      characterId: char.id,
      personaId: recommendedPersona,
      activeLorebookIds: [...char.linkedLorebookIds],
      responseLanguage: settings.responseLanguage,
      messages: buildInitialGreetingMessages(char, now),
      sessionMemory: '',
      authorsNote: '',
      authorsNoteDepth: 2,
      createdAt: now,
      updatedAt: now,
    };
    await dbService.saveSession(newSession);
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveTab('chat');
    setNavOpenMobile(false);
  };

  const handleResetSession = async (source: ChatSession) => {
    const char = characters.find((c) => c.id === source.characterId);
    if (!char) return;
    const now = Date.now();
    const resetSession: ChatSession = {
      ...source,
      title: char.name,
      messages: buildInitialGreetingMessages(char, now),
      sessionMemory: '',
      updatedAt: now,
    };
    await handleUpdateSession(resetSession, true);
  };

  const handleRestorePresetLibrary = async () => {
    const result = await dbService.restorePresetLibrary();
    setCharacters(result.characters);
    setPersonas(result.personas);
    setLorebooks(result.lorebooks);
  };

  const handleUpdateSession = async (updated: ChatSession, persist = true) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s)).sort((a, b) => b.updatedAt - a.updatedAt)
    );
    if (persist) {
      await dbService.saveSession(updated);
    }
  };

  const handleBranchSession = async (source: ChatSession, upToIndex: number) => {
    const now = Date.now();
    const branched: ChatSession = {
      ...source,
      id: `sess-${now}-br`,
      title: `${source.title} ${t.chat.branchedSuffix}`,
      messages: source.messages.slice(0, upToIndex + 1).map((m) => ({ ...m })),
      createdAt: now,
      updatedAt: now,
    };
    await dbService.saveSession(branched);
    setSessions((prev) => [branched, ...prev]);
    setActiveSessionId(branched.id);
  };

  const handleDeleteSession = async (id: string) => {
    await dbService.deleteSession(id);
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0]?.id ?? '');
    }
  };

  const handleSaveCharacter = async (char: CharacterCard) => {
    await dbService.saveCharacter(char);
    setCharacters((prev) => {
      const exists = prev.some((c) => c.id === char.id);
      return exists ? prev.map((c) => (c.id === char.id ? char : c)) : [char, ...prev];
    });
  };

  const handleDeleteCharacter = async (id: string) => {
    await dbService.deleteCharacter(id);
    setCharacters((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSavePersona = async (persona: UserPersona) => {
    await dbService.savePersona(persona);
    setPersonas((prev) => {
      const exists = prev.some((p) => p.id === persona.id);
      return exists ? prev.map((p) => (p.id === persona.id ? persona : p)) : [persona, ...prev];
    });
  };

  const handleDeletePersona = async (id: string) => {
    await dbService.deletePersona(id);
    setPersonas((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveLorebook = async (book: Lorebook) => {
    await dbService.saveLorebook(book);
    setLorebooks((prev) => {
      const exists = prev.some((b) => b.id === book.id);
      return exists ? prev.map((b) => (b.id === book.id ? book : b)) : [book, ...prev];
    });
  };

  const handleDeleteLorebook = async (id: string) => {
    await dbService.deleteLorebook(id);
    setLorebooks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleExportBackup = async () => {
    const payload = await dbService.exportAllData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eclipserp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File) => {
    const text = await file.text();
    const payload = JSON.parse(text) as FullBackupPayload;
    await dbService.importAllData(payload);
    const refreshed = await dbService.initializeIfEmpty();
    setCharacters(refreshed.characters);
    setPersonas(refreshed.personas);
    setLorebooks(refreshed.lorebooks);
    setSessions(refreshed.sessions);
    setSettings(refreshed.settings);
    setActiveSessionId(refreshed.sessions[0]?.id ?? '');
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  if (!ready) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#0b0d12',
          color: '#eef1f8',
        }}
      >
        Loading IndexedDB...
      </div>
    );
  }

  const ollamaStatusLabel =
    ollamaStatus === 'connected'
      ? t.ollama.connected
      : ollamaStatus === 'cors_blocked'
        ? t.ollama.corsBlocked
        : ollamaStatus === 'checking'
          ? t.ollama.checking
          : t.ollama.disconnected;

  return (
    <div className="app-shell">
      {/* Column 1: Navigation Rail */}
      <aside className={`nav-rail ${navOpenMobile ? 'mobile-open' : ''}`}>
        <div className="rail-header">
          <div className="brand-row">
            <div className="brand-title">
              <EclipseLogo size={30} />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                <span>{t.appName}</span>
                <span style={{ fontSize: '0.67rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                  {t.appSubtitle}
                </span>
              </div>
            </div>
            <span className="version-badge">{APP_VERSION}</span>
          </div>

          <div className="rail-controls-row">
            <button className="lang-toggle-btn" onClick={toggleUiLanguage}>
              <Languages size={15} />
              <span>{settings.uiLanguage === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          </div>

          <button className="status-pill" onClick={() => setCorsModalOpen(true)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span className={`status-dot ${ollamaStatus}`} />
              <span>{ollamaStatusLabel}</span>
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>CORS</span>
          </button>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('chat');
              setNavOpenMobile(false);
            }}
          >
            <MessageSquare size={17} />
            {t.nav.chat}
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'library' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('library');
              setNavOpenMobile(false);
            }}
          >
            <Library size={17} />
            {t.nav.library}
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'characters' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('characters');
              setNavOpenMobile(false);
            }}
          >
            <Users size={17} />
            {t.nav.characters}
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'personas' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('personas');
              setNavOpenMobile(false);
            }}
          >
            <UserCheck size={17} />
            {t.nav.personas}
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'lorebooks' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('lorebooks');
              setNavOpenMobile(false);
            }}
          >
            <BookOpen size={17} />
            {t.nav.lorebooks}
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('settings');
              setNavOpenMobile(false);
            }}
          >
            <Settings size={17} />
            {t.nav.settings}
          </button>
        </nav>

        <div className="sessions-section">
          <div className="sessions-header">
            <span>{t.sessions.title}</span>
            {characters[0] && (
              <button
                className="icon-btn"
                title={t.sessions.newChat}
                onClick={() => handleStartChatWith(characters[0])}
              >
                <Plus size={15} />
              </button>
            )}
          </div>
          <div className="sessions-list">
            {sessions.length === 0 ? (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: 6 }}>
                {t.sessions.empty}
              </span>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className={`session-item ${s.id === activeSessionId && activeTab === 'chat' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSessionId(s.id);
                    setActiveTab('chat');
                    setNavOpenMobile(false);
                  }}
                >
                  <span className="session-item-title">{s.title || t.sessions.untitled}</span>
                  <button
                    className="icon-btn danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(s.id);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Column 2: Active Center Workspace */}
      <main className="main-workspace">
        <div className="mobile-topbar">
          <button className="icon-btn" onClick={() => setNavOpenMobile((v) => !v)}>
            <Menu size={20} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <EclipseLogo size={24} />
            <strong>{t.appName}</strong>
          </div>
          <span className="version-badge">{APP_VERSION}</span>
        </div>

        {activeTab === 'chat' && (
          <ChatView
            session={activeSession}
            characters={characters}
            personas={personas}
            lorebooks={lorebooks}
            settings={settings}
            onUpdateSession={handleUpdateSession}
            onResetSession={handleResetSession}
            onBranchSession={handleBranchSession}
            onStartChatWith={handleStartChatWith}
            onNavigateCharacters={() => setActiveTab('characters')}
            drawerOpenMobile={drawerOpenMobile}
            onToggleDrawerMobile={() => setDrawerOpenMobile((v) => !v)}
            t={t}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            characters={characters}
            personas={personas}
            lorebooks={lorebooks}
            onStartChatWith={handleStartChatWith}
            onEditCharacter={(charId) => {
              setEditingCharacterId(charId);
              setActiveTab('characters');
            }}
            onImportCharacter={handleSaveCharacter}
            onRestorePresetLibrary={handleRestorePresetLibrary}
            t={t}
          />
        )}

        {activeTab === 'characters' && (
          <CharactersView
            characters={characters}
            personas={personas}
            lorebooks={lorebooks}
            initialSelectedId={editingCharacterId}
            onSaveCharacter={handleSaveCharacter}
            onDeleteCharacter={handleDeleteCharacter}
            onStartChatWith={handleStartChatWith}
            onRestorePresetLibrary={handleRestorePresetLibrary}
            t={t}
          />
        )}

        {activeTab === 'personas' && (
          <PersonasView
            personas={personas}
            activePersonaId={settings.activePersonaId}
            onSavePersona={handleSavePersona}
            onDeletePersona={handleDeletePersona}
            onSetActivePersona={(id) => handleUpdateSettings({ ...settings, activePersonaId: id })}
            t={t}
          />
        )}

        {activeTab === 'lorebooks' && (
          <LorebooksView
            lorebooks={lorebooks}
            onSaveLorebook={handleSaveLorebook}
            onDeleteLorebook={handleDeleteLorebook}
            t={t}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            ollamaStatus={ollamaStatus}
            ollamaModels={ollamaModels}
            usedPreferred={usedPreferred}
            usedFallback={usedFallback}
            onRefreshOllama={() => refreshOllama()}
            onOpenCorsModal={() => setCorsModalOpen(true)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onRestorePresetLibrary={handleRestorePresetLibrary}
            t={t}
          />
        )}
      </main>

      <CorsModal
        isOpen={corsModalOpen}
        onClose={() => setCorsModalOpen(false)}
        status={ollamaStatus}
        ollamaUrl={settings.ollamaUrl}
        errorMessage={ollamaError}
        onRecheck={() => refreshOllama()}
        t={t}
      />
    </div>
  );
};

export default App;
