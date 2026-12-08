import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  HardDrive,
  Languages,
  Library,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { APP_VERSION } from './config/version';
import { dbService } from './db/indexedDb';
import { DEFAULT_SETTINGS } from './db/seedData';
import { translations } from './i18n/translations';
import { checkHordeStatus } from './services/aiHorde';
import {
  linkAutoSaveFile,
  pullFromGithubGist,
  pushToGithubGist,
  reauthorizeAutoSaveFile,
  runAutoSaveMirror,
} from './services/backupSync';
import {
  ActiveTab,
  AppSettings,
  AutoSaveStatus,
  CharacterCard,
  ChatSession,
  FullBackupPayload,
  HordeConnectionStatus,
  HordeModelInfo,
  Lorebook,
  UserPersona,
} from './types/models';
import { CharactersView } from './components/CharactersView';
import { ChatView } from './components/ChatView';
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

  // AI Horde live status
  const [hordeStatus, setHordeStatus] = useState<HordeConnectionStatus>('checking');
  const [hordeModels, setHordeModels] = useState<HordeModelInfo[]>([]);
  const [hordeTotalWorkers, setHordeTotalWorkers] = useState(0);
  const [hordeError, setHordeError] = useState<string | undefined>(undefined);

  // Sidebar & Drawer toggles
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [navOpenMobile, setNavOpenMobile] = useState(false);
  const [drawerOpenMobile, setDrawerOpenMobile] = useState(false);

  // Zero-loss Auto-Save, Gist Sync & In-Flight Guard
  const [dataRevision, setDataRevision] = useState(0);
  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>('saved');
  const [linkedFileName, setLinkedFileName] = useState<string | null>(null);
  const [gistSyncing, setGistSyncing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const markDirty = useCallback(() => {
    setDataRevision((r) => r + 1);
  }, []);

  const t = translations[settings.uiLanguage];

  useEffect(() => {
    document.documentElement.dir = settings.uiLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.uiLanguage;
  }, [settings.uiLanguage]);

  const refreshHorde = useCallback(
    async (currentSettings?: AppSettings) => {
      const target = currentSettings ?? settings;
      setHordeStatus('checking');
      const res = await checkHordeStatus(target.hordeApiKey);
      setHordeStatus(res.status);
      setHordeModels(res.models);
      setHordeTotalWorkers(res.totalWorkers);
      setHordeError(res.errorMessage);
    },
    [settings]
  );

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

      const storedHandle = await dbService.getAutoSaveHandle();
      if (storedHandle) {
        setLinkedFileName(storedHandle.fileName);
      }

      setReady(true);
      await refreshHorde(data.settings);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced 3s automatic local mirror (File System Access API + localStorage rolling snapshot)
  useEffect(() => {
    if (!ready || dataRevision === 0) return;
    setAutoSaveStatus('saving');
    const timer = setTimeout(async () => {
      const res = await runAutoSaveMirror();
      setAutoSaveStatus(res.status);
      if (res.fileName) setLinkedFileName(res.fileName);
    }, 3000);
    return () => clearTimeout(timer);
  }, [dataRevision, ready]);

  // Debounced 10s automatic Private GitHub Gist Cloud Sync
  useEffect(() => {
    if (!ready || dataRevision === 0) return;
    const cfg = settings.gistSync;
    if (!cfg?.enabled || !cfg.token?.trim()) return;

    const timer = setTimeout(async () => {
      setGistSyncing(true);
      try {
        const res = await pushToGithubGist(cfg.token, cfg.gistId);
        const updatedSettings: AppSettings = {
          ...settings,
          gistSync: {
            ...cfg,
            gistId: res.gistId,
            lastSyncedAt: res.syncedAt,
          },
        };
        setSettings(updatedSettings);
        await dbService.saveSettings(updatedSettings);
      } catch {
        // Silent background error; user can inspect via Sync Now in Settings
      } finally {
        setGistSyncing(false);
      }
    }, 10000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataRevision, ready, settings.gistSync?.enabled, settings.gistSync?.token]);

  // Warn before closing tab if AI generation or backup/sync is in progress
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isGenerating || autoSaveStatus === 'saving' || gistSyncing) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isGenerating, autoSaveStatus, gistSyncing]);

  const handleUpdateSettings = async (next: AppSettings) => {
    setSettings(next);
    await dbService.saveSettings(next);
    markDirty();
  };

  const handleLinkAutoSaveFile = async () => {
    const res = await linkAutoSaveFile();
    setLinkedFileName(res.fileName);
    setAutoSaveStatus('saved');
  };

  const handleReauthorizeAutoSave = async () => {
    const res = await reauthorizeAutoSaveFile();
    if (res.granted) {
      setAutoSaveStatus('saved');
      if (res.fileName) setLinkedFileName(res.fileName);
    }
  };

  const handleUnlinkAutoSaveFile = async () => {
    await dbService.clearAutoSaveHandle();
    setLinkedFileName(null);
    setAutoSaveStatus('saved');
  };

  const handleGistPushNow = async () => {
    const cfg = settings.gistSync;
    if (!cfg?.token?.trim()) {
      throw new Error('GitHub Personal Access Token (gist scope) is required.');
    }
    setGistSyncing(true);
    try {
      const res = await pushToGithubGist(cfg.token, cfg.gistId);
      const nextSettings: AppSettings = {
        ...settings,
        gistSync: {
          ...cfg,
          gistId: res.gistId,
          lastSyncedAt: res.syncedAt,
        },
      };
      setSettings(nextSettings);
      await dbService.saveSettings(nextSettings);
    } finally {
      setGistSyncing(false);
    }
  };

  const handleGistPullNow = async () => {
    const cfg = settings.gistSync;
    if (!cfg?.token?.trim()) {
      throw new Error('GitHub Personal Access Token (gist scope) is required.');
    }
    setGistSyncing(true);
    try {
      const { payload, gistId } = await pullFromGithubGist(cfg.token, cfg.gistId);
      await dbService.importAllData(payload);
      const refreshed = await dbService.initializeIfEmpty();
      const mergedSettings: AppSettings = {
        ...refreshed.settings,
        gistSync: {
          token: cfg.token,
          gistId,
          enabled: cfg.enabled,
          lastSyncedAt: Date.now(),
        },
      };
      await dbService.saveSettings(mergedSettings);
      setCharacters(refreshed.characters);
      setPersonas(refreshed.personas);
      setLorebooks(refreshed.lorebooks);
      setSessions(refreshed.sessions);
      setSettings(mergedSettings);
      setActiveSessionId(refreshed.sessions[0]?.id ?? '');
    } finally {
      setGistSyncing(false);
    }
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
    markDirty();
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
      markDirty();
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
    markDirty();
  };

  const handleDeleteSession = async (id: string) => {
    await dbService.deleteSession(id);
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0]?.id ?? '');
    }
    markDirty();
  };

  const handleSaveCharacter = async (char: CharacterCard) => {
    await dbService.saveCharacter(char);
    setCharacters((prev) => {
      const exists = prev.some((c) => c.id === char.id);
      return exists ? prev.map((c) => (c.id === char.id ? char : c)) : [char, ...prev];
    });
    markDirty();
  };

  const handleDeleteCharacter = async (id: string) => {
    await dbService.deleteCharacter(id);
    setCharacters((prev) => prev.filter((c) => c.id !== id));
    markDirty();
  };

  const handleSavePersona = async (persona: UserPersona) => {
    await dbService.savePersona(persona);
    setPersonas((prev) => {
      const exists = prev.some((p) => p.id === persona.id);
      return exists ? prev.map((p) => (p.id === persona.id ? persona : p)) : [persona, ...prev];
    });
    markDirty();
  };

  const handleDeletePersona = async (id: string) => {
    await dbService.deletePersona(id);
    setPersonas((prev) => prev.filter((p) => p.id !== id));
    markDirty();
  };

  const handleSaveLorebook = async (book: Lorebook) => {
    await dbService.saveLorebook(book);
    setLorebooks((prev) => {
      const exists = prev.some((b) => b.id === book.id);
      return exists ? prev.map((b) => (b.id === book.id ? book : b)) : [book, ...prev];
    });
    markDirty();
  };

  const handleDeleteLorebook = async (id: string) => {
    await dbService.deleteLorebook(id);
    setLorebooks((prev) => prev.filter((b) => b.id !== id));
    markDirty();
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
          background: '#09090b',
          color: '#a1a1aa',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.82rem',
        }}
      >
        Initializing EclipseRP...
      </div>
    );
  }

  const hordeStatusSummary =
    hordeStatus === 'connected'
      ? `AI Horde • ${hordeTotalWorkers} ${t.horde.workersOnline}`
      : hordeStatus === 'checking'
        ? t.horde.checking
        : t.horde.disconnected;

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'chat', label: t.nav.chat, icon: <MessageSquare size={16} /> },
    { id: 'library', label: t.nav.library, icon: <Library size={16} /> },
    { id: 'characters', label: t.nav.characters, icon: <Users size={16} /> },
    { id: 'personas', label: t.nav.personas, icon: <UserCheck size={16} /> },
    { id: 'lorebooks', label: t.nav.lorebooks, icon: <BookOpen size={16} /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings size={16} /> },
  ];

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Slim Collapsible Navigation Rail */}
      <aside className={`nav-rail ${navOpenMobile ? 'mobile-open' : ''}`}>
        <div className="rail-top">
          <div className="brand-row">
            <div className="brand-identity">
              <EclipseLogo size={24} />
              {!sidebarCollapsed && <span className="brand-wordmark">{t.appName}</span>}
            </div>
            {!sidebarCollapsed && <span className="version-pill">{APP_VERSION}</span>}
          </div>

          {!sidebarCollapsed && (
            <button
              className="rail-status-bar"
              title={hordeError || hordeStatusSummary}
              onClick={() => refreshHorde()}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <span className={`status-dot ${hordeStatus}`} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {hordeStatusSummary}
                </span>
              </span>
              <RefreshCw size={12} className={hordeStatus === 'checking' ? 'spin' : ''} />
            </button>
          )}
        </div>

        <nav className="rail-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`rail-nav-item ${activeTab === item.id ? 'active' : ''}`}
              title={item.label}
              onClick={() => {
                setActiveTab(item.id);
                setNavOpenMobile(false);
              }}
            >
              {item.icon}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {!sidebarCollapsed ? (
          <div className="rail-sessions">
            <div className="rail-section-header">
              <span>{t.sessions.title}</span>
              {characters[0] && (
                <button
                  className="icon-btn"
                  style={{ width: 24, height: 24 }}
                  title={t.sessions.newChat}
                  onClick={() => handleStartChatWith(characters[0])}
                >
                  <Plus size={14} />
                </button>
              )}
            </div>
            <div className="rail-sessions-list">
              {sessions.length === 0 ? (
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', padding: '4px 6px' }}>
                  {t.sessions.empty}
                </span>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`session-row ${s.id === activeSessionId && activeTab === 'chat' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveSessionId(s.id);
                      setActiveTab('chat');
                      setNavOpenMobile(false);
                    }}
                  >
                    <span className="session-row-title" dir="auto">
                      {s.title || t.sessions.untitled}
                    </span>
                    <button
                      className="icon-btn danger session-row-del"
                      style={{ width: 24, height: 24 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSession(s.id);
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1 }} />
        )}

        {!sidebarCollapsed && (
          <div style={{ padding: '0 8px 6px' }}>
            <button
              className="rail-status-bar"
              style={{ height: 28, fontSize: '0.7rem' }}
              title={linkedFileName || t.settings.autoSaveSection}
              onClick={() => {
                if (autoSaveStatus === 'needs_permission') {
                  void handleReauthorizeAutoSave();
                } else {
                  setActiveTab('settings');
                }
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                {autoSaveStatus === 'saving' || gistSyncing ? (
                  <RefreshCw size={11} className="spin" />
                ) : autoSaveStatus === 'needs_permission' ? (
                  <HardDrive size={11} color="var(--status-warn)" />
                ) : (
                  <Check size={11} color="var(--status-ok)" />
                )}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {autoSaveStatus === 'saving' || gistSyncing
                    ? t.settings.autoSavingBadge
                    : autoSaveStatus === 'needs_permission'
                      ? t.settings.needsPermissionBadge
                      : `${t.settings.autoSavedBadge}${linkedFileName ? ` • ${linkedFileName}` : ''}`}
                </span>
              </span>
            </button>
          </div>
        )}

        <div className="rail-footer">
          {!sidebarCollapsed && (
            <button
              className="btn btn-sm"
              style={{ flex: 1 }}
              onClick={toggleUiLanguage}
            >
              <Languages size={14} />
              <span>{settings.uiLanguage === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          )}
          <button
            className="icon-btn"
            style={{ marginInline: sidebarCollapsed ? 'auto' : undefined }}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((v) => !v)}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>
      </aside>

      {/* Main Active Workspace */}
      <main className="main-workspace">
        <div className="mobile-topbar">
          <button className="icon-btn" onClick={() => setNavOpenMobile((v) => !v)}>
            <Menu size={18} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <EclipseLogo size={22} />
            <span className="brand-wordmark">{t.appName}</span>
          </div>
          <span className="version-pill">{APP_VERSION}</span>
        </div>

        {activeTab === 'chat' && (
          <ChatView
            session={activeSession}
            characters={characters}
            personas={personas}
            lorebooks={lorebooks}
            settings={settings}
            hordeModels={hordeModels}
            onUpdateSession={handleUpdateSession}
            onResetSession={handleResetSession}
            onBranchSession={handleBranchSession}
            onStartChatWith={handleStartChatWith}
            onNavigateCharacters={() => setActiveTab('characters')}
            drawerOpenMobile={drawerOpenMobile}
            onToggleDrawerMobile={() => setDrawerOpenMobile((v) => !v)}
            onGeneratingChange={setIsGenerating}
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
            hordeStatus={hordeStatus}
            hordeModels={hordeModels}
            hordeTotalWorkers={hordeTotalWorkers}
            onRefreshHorde={() => refreshHorde()}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onRestorePresetLibrary={handleRestorePresetLibrary}
            autoSaveStatus={autoSaveStatus}
            linkedFileName={linkedFileName}
            onLinkAutoSaveFile={handleLinkAutoSaveFile}
            onReauthorizeAutoSave={handleReauthorizeAutoSave}
            onUnlinkAutoSaveFile={handleUnlinkAutoSaveFile}
            gistSyncing={gistSyncing}
            onGistPushNow={handleGistPushNow}
            onGistPullNow={handleGistPullNow}
            t={t}
          />
        )}
      </main>
    </div>
  );
};

export default App;
