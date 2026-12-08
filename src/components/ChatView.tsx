import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Brain,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit3,
  Eye,
  GitBranch,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  Trash2,
  User,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { generateHordeText, summarizeChatWithHorde } from '../services/aiHorde';
import { getCleanDisplayName, resolveMacros } from '../services/macros';
import { buildAssembledPrompt } from '../services/promptBuilder';
import {
  AppSettings,
  CharacterCard,
  ChatMessage,
  ChatSession,
  HordeModelInfo,
  HordeQueueProgress,
  Lorebook,
  ResponseLanguageMode,
  UserPersona,
} from '../types/models';
import { ContextInspectorModal } from './ContextInspectorModal';
import { RichMessageRenderer } from './RichMessageRenderer';

interface ChatViewProps {
  session: ChatSession | null;
  characters: CharacterCard[];
  personas: UserPersona[];
  lorebooks: Lorebook[];
  settings: AppSettings;
  hordeModels: HordeModelInfo[];
  onUpdateSession: (session: ChatSession, persist?: boolean) => Promise<void>;
  onResetSession: (session: ChatSession) => Promise<void>;
  onBranchSession: (session: ChatSession, upToIndex: number) => Promise<void>;
  onStartChatWith: (char: CharacterCard) => Promise<void>;
  onNavigateCharacters: () => void;
  drawerOpenMobile: boolean;
  onToggleDrawerMobile: () => void;
  onGeneratingChange?: (generating: boolean) => void;
  t: TranslationStrings;
}

export const ChatView: React.FC<ChatViewProps> = ({
  session,
  characters,
  personas,
  lorebooks,
  settings,
  hordeModels,
  onUpdateSession,
  onResetSession,
  onBranchSession,
  onStartChatWith,
  onNavigateCharacters,
  drawerOpenMobile,
  onToggleDrawerMobile,
  onGeneratingChange,
  t,
}) => {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [queueProgress, setQueueProgress] = useState<HordeQueueProgress | null>(null);
  const [lastModelUsed, setLastModelUsed] = useState<string>('');
  const [streamError, setStreamError] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [drawerVisibleDesktop, setDrawerVisibleDesktop] = useState(true);

  // Accordion states inside 280px Context Drawer
  const [openPersonaAcc, setOpenPersonaAcc] = useState(true);
  const [openLoreAcc, setOpenLoreAcc] = useState(true);
  const [openMemoryAcc, setOpenMemoryAcc] = useState(false);
  const [openPowersAcc, setOpenPowersAcc] = useState(false);

  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summarizeError, setSummarizeError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const personaDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!personaMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (personaDropdownRef.current && !personaDropdownRef.current.contains(e.target as Node)) {
        setPersonaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [personaMenuOpen]);

  // Auto-expand textarea height cleanly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const character = useMemo(
    () => characters.find((c) => c.id === session?.characterId) ?? null,
    [characters, session?.characterId]
  );

  const activePersona = useMemo(
    () =>
      personas.find((p) => p.id === (session?.personaId || settings.activePersonaId)) ??
      personas[0],
    [personas, session?.personaId, settings.activePersonaId]
  );

  const displayCharName = useMemo(
    () =>
      getCleanDisplayName(
        character?.name,
        session?.responseLanguage ?? settings.uiLanguage,
        'Character'
      ),
    [character?.name, session?.responseLanguage, settings.uiLanguage]
  );

  const displayUserName = useMemo(
    () =>
      getCleanDisplayName(
        activePersona?.name,
        session?.responseLanguage ?? settings.uiLanguage,
        t.chat.you
      ),
    [activePersona?.name, session?.responseLanguage, settings.uiLanguage, t.chat.you]
  );

  const assembledPrompt = useMemo(() => {
    if (!session || !character) return null;
    return buildAssembledPrompt({
      character,
      persona: activePersona,
      lorebooks,
      activeLorebookIds: session.activeLorebookIds,
      messages: session.messages,
      responseLanguage: session.responseLanguage,
      scanDepth: settings.scanDepth,
      lorebookTokenBudget: settings.lorebookTokenBudget,
      sessionMemory: session.sessionMemory,
      authorsNote: session.authorsNote,
      authorsNoteDepth: session.authorsNoteDepth,
    });
  }, [session, character, activePersona, lorebooks, settings.scanDepth, settings.lorebookTokenBudget]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages.length, isStreaming]);

  useEffect(() => {
    onGeneratingChange?.(isStreaming);
  }, [isStreaming, onGeneratingChange]);

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const runGeneration = async (
    targetSession: ChatSession,
    assistantMsgId: string,
    mode: 'new' | 'regenerate' | 'continue'
  ) => {
    if (!character) return;
    setStreamError(null);
    setQueueProgress(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const historyForPrompt =
      mode === 'continue'
        ? targetSession.messages
        : targetSession.messages.slice(0, targetSession.messages.length - 1);

    const prompt = buildAssembledPrompt({
      character,
      persona: activePersona,
      lorebooks,
      activeLorebookIds: targetSession.activeLorebookIds,
      messages: historyForPrompt,
      responseLanguage: targetSession.responseLanguage,
      scanDepth: settings.scanDepth,
      lorebookTokenBudget: settings.lorebookTokenBudget,
      sessionMemory: targetSession.sessionMemory,
      authorsNote: targetSession.authorsNote,
      authorsNoteDepth: targetSession.authorsNoteDepth,
      isContinue: mode === 'continue',
    });

    const existingMsg = targetSession.messages.find((m) => m.id === assistantMsgId);
    const baseText = mode === 'continue' ? existingMsg?.content ?? '' : '';

    try {
      const result = await generateHordeText({
        apiKey: settings.hordeApiKey,
        autoSelectModel: settings.autoSelectModel,
        selectedModels: settings.selectedModels,
        onlineModels: hordeModels,
        messages: prompt.messages,
        sampling: settings.sampling,
        signal: controller.signal,
        onProgress: (progress) => {
          setQueueProgress(progress);
        },
      });

      if (result.modelUsed) {
        setLastModelUsed(result.modelUsed);
      }

      const finalText = mode === 'continue' ? `${baseText}${result.text}` : result.text;
      const finalizedMessages = targetSession.messages.map((m) => {
        if (m.id !== assistantMsgId) return m;
        const swipes = m.swipes ? [...m.swipes] : [''];
        const idx = m.activeSwipeIndex ?? 0;
        swipes[idx] = finalText;
        return { ...m, content: finalText, swipes, activeSwipeIndex: idx };
      });
      await onUpdateSession(
        {
          ...targetSession,
          messages: finalizedMessages,
          updatedAt: Date.now(),
        },
        true
      );
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        if (mode === 'new') {
          const cleaned = targetSession.messages.filter(
            (m) => !(m.id === assistantMsgId && !m.content.trim())
          );
          await onUpdateSession({ ...targetSession, messages: cleaned, updatedAt: Date.now() }, true);
        }
      } else {
        setStreamError(err instanceof Error ? err.message : t.chat.streamingError);
      }
    } finally {
      setIsStreaming(false);
      setQueueProgress(null);
      abortRef.current = null;
    }
  };

  const handleSendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend || !session || !character || isStreaming) return;

    if (!overrideText) setInput('');

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `msg-${now}-u`,
      role: 'user',
      content: textToSend,
      timestamp: now,
    };

    const assistantMsgId = `msg-${now + 1}-a`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      swipes: [''],
      activeSwipeIndex: 0,
      timestamp: now + 1,
    };

    const nextSession: ChatSession = {
      ...session,
      title:
        session.messages.length <= 1
          ? textToSend.slice(0, 36) || session.title
          : session.title,
      messages: [...session.messages, userMsg, assistantPlaceholder],
      updatedAt: now,
    };

    await onUpdateSession(nextSession);
    await runGeneration(nextSession, assistantMsgId, 'new');
  };

  const handleRegenerate = async (msg: ChatMessage) => {
    if (!session || isStreaming) return;
    const msgIdx = session.messages.findIndex((m) => m.id === msg.id);
    if (msgIdx === -1) return;

    const existingSwipes = msg.swipes && msg.swipes.length > 0 ? [...msg.swipes] : [msg.content];
    const newSwipeIndex = existingSwipes.length;
    existingSwipes.push('');

    const truncated = session.messages.slice(0, msgIdx + 1).map((m) =>
      m.id === msg.id
        ? { ...m, content: '', swipes: existingSwipes, activeSwipeIndex: newSwipeIndex }
        : m
    );

    const nextSession: ChatSession = {
      ...session,
      messages: truncated,
      updatedAt: Date.now(),
    };
    await onUpdateSession(nextSession);
    await runGeneration(nextSession, msg.id, 'regenerate');
  };

  const handleContinue = async (msg: ChatMessage) => {
    if (!session || isStreaming) return;
    await runGeneration(session, msg.id, 'continue');
  };

  const handleSwipe = async (msg: ChatMessage, delta: number) => {
    if (!session || !msg.swipes || msg.swipes.length <= 1) return;
    const current = msg.activeSwipeIndex ?? 0;
    const nextIdx = (current + delta + msg.swipes.length) % msg.swipes.length;
    const updatedMessages = session.messages.map((m) =>
      m.id === msg.id ? { ...m, activeSwipeIndex: nextIdx, content: m.swipes![nextIdx] } : m
    );
    await onUpdateSession({
      ...session,
      messages: updatedMessages,
      updatedAt: Date.now(),
    });
  };

  const handleSaveEdit = async (msgId: string) => {
    if (!session) return;
    const updatedMessages = session.messages.map((m) => {
      if (m.id !== msgId) return m;
      if (m.role === 'assistant' && m.swipes) {
        const swipes = [...m.swipes];
        swipes[m.activeSwipeIndex ?? 0] = editingText;
        return { ...m, content: editingText, swipes };
      }
      return { ...m, content: editingText };
    });
    await onUpdateSession({
      ...session,
      messages: updatedMessages,
      updatedAt: Date.now(),
    });
    setEditingMsgId(null);
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!session) return;
    const updatedMessages = session.messages.filter((m) => m.id !== msgId);
    await onUpdateSession({
      ...session,
      messages: updatedMessages,
      updatedAt: Date.now(),
    });
  };

  const handleAutoSummarize = async () => {
    if (!session || !character || isSummarizing || session.messages.length === 0) return;
    setIsSummarizing(true);
    setSummarizeError(null);
    try {
      const recentTranscript = session.messages
        .slice(-24)
        .map((m) => `${m.role === 'user' ? displayUserName : displayCharName}: ${m.content}`)
        .join('\n\n');
      const summary = await summarizeChatWithHorde({
        apiKey: settings.hordeApiKey,
        autoSelectModel: settings.autoSelectModel,
        selectedModels: settings.selectedModels,
        onlineModels: hordeModels,
        transcript: recentTranscript,
        existingMemory: session.sessionMemory,
        language: session.responseLanguage,
      });
      if (summary) {
        await onUpdateSession({
          ...session,
          sessionMemory: summary,
          updatedAt: Date.now(),
        });
      }
    } catch (err) {
      setSummarizeError(err instanceof Error ? err.message : t.chat.summarizeError);
    } finally {
      setIsSummarizing(false);
    }
  };

  const hasUserMessages = session ? session.messages.some((m) => m.role === 'user') : false;
  const firstAssistantMsg =
    session && session.messages.length === 1 && session.messages[0].role === 'assistant'
      ? session.messages[0]
      : null;
  const headerGreetingCount = firstAssistantMsg?.swipes?.length ?? 0;
  const headerGreetingIndex = (firstAssistantMsg?.activeSwipeIndex ?? 0) + 1;

  if (!session || !character) {
    return (
      <div className="studio-page" style={{ display: 'grid', placeItems: 'center' }}>
        <div className="flat-panel" style={{ maxWidth: 460, textAlign: 'center', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{t.chat.selectCharacter}</h3>
          <p className="studio-subtitle" style={{ margin: 0 }}>
            {t.chat.noCharacterWarning}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {characters.slice(0, 4).map((c) => (
              <button key={c.id} className="btn btn-primary" onClick={() => onStartChatWith(c)}>
                {getCleanDisplayName(c.name, settings.uiLanguage)}
              </button>
            ))}
            <button className="btn" onClick={onNavigateCharacters}>
              {t.chat.goToCharacters}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`chat-layout ${!drawerVisibleDesktop ? 'drawer-hidden' : ''}`}>
      <div className="chat-main">
        {/* Minimal Hairline Topbar */}
        <header className="chat-topbar">
          <div className="chat-char-meta">
            <div className="avatar-frame">
              {character.avatar ? <img src={character.avatar} alt={displayCharName} /> : <User size={16} />}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="chat-char-name" dir="auto">
                {displayCharName}
              </div>
              <div className="chat-char-sub">
                {lastModelUsed || (settings.autoSelectModel ? 'AI Horde (Auto)' : settings.selectedModels[0] || 'AI Horde')}
                {' · '}~{assembledPrompt?.totalEstimatedTokens ?? 0} {t.chat.tokensUsed}
              </div>
            </div>
          </div>

          <div className="chat-topbar-actions">
            {!hasUserMessages && firstAssistantMsg && headerGreetingCount > 1 && (
              <div className="swipe-pill">
                <span style={{ paddingInline: 4, fontFamily: 'inherit' }}>{t.chat.greetingLabel}</span>
                <button className="icon-btn" style={{ width: 22, height: 22 }} onClick={() => handleSwipe(firstAssistantMsg, -1)}>
                  <ChevronLeft size={13} />
                </button>
                <span>
                  {headerGreetingIndex}/{headerGreetingCount}
                </span>
                <button className="icon-btn" style={{ width: 22, height: 22 }} onClick={() => handleSwipe(firstAssistantMsg, 1)}>
                  <ChevronRight size={13} />
                </button>
              </div>
            )}
            <button
              className="btn btn-sm"
              disabled={isStreaming}
              title={t.chat.resetChat}
              onClick={() => onResetSession(session)}
            >
              <RotateCcw size={13} />
              <span>{t.chat.resetChat}</span>
            </button>
            <button className="btn btn-sm" onClick={() => setInspectorOpen(true)}>
              <Eye size={13} />
              <span>{t.chat.contextInspector}</span>
            </button>
            <button
              className="icon-btn"
              title={t.chat.drawerTitle}
              onClick={() => {
                if (window.innerWidth <= 1120) {
                  onToggleDrawerMobile();
                } else {
                  setDrawerVisibleDesktop((v) => !v);
                }
              }}
            >
              {drawerVisibleDesktop ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
            </button>
          </div>
        </header>

        {/* Centered Editorial Reader Column (780px) */}
        <div className="chat-scroll">
          <div className="chat-reader-column">
            {session.messages.map((msg, idx) => {
              const isLastAssistant =
                msg.role === 'assistant' && idx === session.messages.length - 1;
              const swipeCount = msg.swipes?.length ?? 1;
              const activeSwipe = (msg.activeSwipeIndex ?? 0) + 1;

              return (
                <article key={msg.id} className={`msg-block ${msg.role}`}>
                  <div className="msg-header">
                    <span className="msg-author" dir="auto">
                      {msg.role === 'user' ? displayUserName : displayCharName}
                    </span>

                    <div className="msg-toolbar">
                      {msg.role === 'assistant' && swipeCount > 1 && (
                        <div className="swipe-pill">
                          <button className="icon-btn" style={{ width: 22, height: 22 }} onClick={() => handleSwipe(msg, -1)}>
                            <ChevronLeft size={12} />
                          </button>
                          <span>
                            {activeSwipe}/{swipeCount}
                          </span>
                          <button className="icon-btn" style={{ width: 22, height: 22 }} onClick={() => handleSwipe(msg, 1)}>
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      )}

                      {isLastAssistant && !isStreaming && (
                        <>
                          <button
                            className="icon-btn"
                            title={t.chat.regenerate}
                            onClick={() => handleRegenerate(msg)}
                          >
                            <RefreshCw size={13} />
                          </button>
                          <button
                            className="icon-btn"
                            title={t.chat.continueBtn}
                            onClick={() => handleContinue(msg)}
                          >
                            <Play size={13} />
                          </button>
                        </>
                      )}

                      <button
                        className="icon-btn"
                        title={t.chat.branch}
                        onClick={() => onBranchSession(session, idx)}
                      >
                        <GitBranch size={13} />
                      </button>
                      <button
                        className="icon-btn"
                        title={t.chat.edit}
                        onClick={() => {
                          setEditingMsgId(msg.id);
                          setEditingText(msg.content);
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        className="icon-btn danger"
                        title={t.chat.delete}
                        onClick={() => handleDeleteMessage(msg.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {editingMsgId === msg.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <textarea
                        className="form-textarea"
                        dir="auto"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="btn btn-sm" onClick={() => setEditingMsgId(null)}>
                          {t.chat.cancel}
                        </button>
                        <button className="btn btn-sm btn-primary" onClick={() => handleSaveEdit(msg.id)}>
                          {t.chat.save}
                        </button>
                      </div>
                    </div>
                  ) : isStreaming && isLastAssistant && !msg.content ? (
                    <div className="queue-banner">
                      <RefreshCw size={14} className="spin" />
                      <span>
                        {queueProgress
                          ? queueProgress.processing > 0
                            ? t.horde.generatingNow
                            : `${t.horde.queuedPrefix} — ${t.horde.positionLabel}: #${queueProgress.queuePosition} | ${t.horde.etaLabel}: ${queueProgress.waitTime} ${t.horde.secondsUnit}...`
                          : t.horde.submittingJob}
                      </span>
                    </div>
                  ) : (
                    <RichMessageRenderer
                      content={
                        msg.content
                          ? resolveMacros(msg.content, displayCharName, displayUserName)
                          : ''
                      }
                    />
                  )}
                </article>
              );
            })}
            <div ref={bottomRef} />
          </div>
        </div>

        {streamError && <div className="error-banner">{streamError}</div>}

        {/* Docked Minimal Composer + Inline 28px Quick Power Chips */}
        <div className="composer-dock">
          <div className="composer-inner">
            {character.shortcuts.length > 0 && (
              <div className="quick-chips-row">
                {character.shortcuts.map((sc) => (
                  <button
                    key={sc.id}
                    className="power-chip"
                    title={sc.content}
                    onClick={() => setInput((prev) => (prev ? `${prev} ${sc.content}` : sc.content))}
                    onDoubleClick={() => handleSendMessage(sc.content)}
                  >
                    <Zap size={11} />
                    <span>{sc.label || sc.content.slice(0, 18)}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="composer-surface">
              <textarea
                ref={textareaRef}
                rows={1}
                className="composer-input"
                dir="auto"
                placeholder={t.chat.placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              {isStreaming ? (
                <button className="btn btn-danger" onClick={stopStreaming}>
                  <Square size={14} />
                  <span>{t.chat.stop}</span>
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  disabled={!input.trim()}
                  onClick={() => handleSendMessage()}
                >
                  <Send size={14} />
                  <span>{t.chat.send}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible 280px Context Inspector Drawer with Accordions */}
      {(drawerVisibleDesktop || drawerOpenMobile) && (
        <aside className={`context-drawer ${drawerOpenMobile ? 'mobile-open' : ''}`}>
          <div className="drawer-header">
            <span className="drawer-title">{t.chat.drawerTitle}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="mono-badge">
                {session.responseLanguage === 'fusha' ? 'الفصحى' : session.responseLanguage.toUpperCase()}
              </span>
              <button
                className="icon-btn mobile-only-btn"
                onClick={onToggleDrawerMobile}
                aria-label={t.common.close}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Accordion 1: Persona & Narrative Language */}
          <div className="accordion-section">
            <button className="accordion-trigger" onClick={() => setOpenPersonaAcc((v) => !v)}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <User size={13} />
                {t.chat.activePersona}
              </span>
              {openPersonaAcc ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {openPersonaAcc && (
              <div className="accordion-body">
                <div className="persona-dropdown" ref={personaDropdownRef}>
                  <button
                    type="button"
                    className="persona-dropdown-trigger"
                    onClick={() => setPersonaMenuOpen((v) => !v)}
                  >
                    <div style={{ minWidth: 0, flex: 1, textAlign: 'start' }}>
                      <div className="persona-primary-name" dir="auto">
                        {activePersona?.name || t.common.none}
                      </div>
                      <div className="persona-universe-badge" dir="auto">
                        {activePersona?.universe?.trim() || t.personas.standaloneUniverseDefault}
                      </div>
                    </div>
                    {personaMenuOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>

                  {personaMenuOpen && (
                    <div className="persona-dropdown-menu">
                      {personas.map((p) => {
                        const isSelected = p.id === (session.personaId || activePersona?.id);
                        return (
                          <button
                            type="button"
                            key={p.id}
                            className={`persona-dropdown-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              onUpdateSession({ ...session, personaId: p.id, updatedAt: Date.now() });
                              setPersonaMenuOpen(false);
                            }}
                          >
                            <div className="persona-primary-name" dir="auto">
                              {p.name}
                            </div>
                            <div className="persona-universe-badge" dir="auto">
                              {p.universe?.trim() || t.personas.standaloneUniverseDefault}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">{t.chat.responseLang}</label>
                  <select
                    className="form-select"
                    value={session.responseLanguage}
                    onChange={(e) =>
                      onUpdateSession({
                        ...session,
                        responseLanguage: e.target.value as ResponseLanguageMode,
                        updatedAt: Date.now(),
                      })
                    }
                  >
                    <option value="fusha">{t.responseModes.fusha}</option>
                    <option value="english">{t.responseModes.english}</option>
                    <option value="match">{t.responseModes.match}</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Accordion 2: Active Lorebooks & Triggered Entries */}
          <div className="accordion-section">
            <button className="accordion-trigger" onClick={() => setOpenLoreAcc((v) => !v)}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={13} />
                {t.chat.activeLorebooks}
              </span>
              <span className="mono-badge">{assembledPrompt?.triggeredEntries.length ?? 0}</span>
            </button>
            {openLoreAcc && (
              <div className="accordion-body">
                {lorebooks.length === 0 ? (
                  <span className="form-hint">{t.common.none}</span>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {lorebooks.map((lb) => {
                      const checked = session.activeLorebookIds.includes(lb.id);
                      return (
                        <label key={lb.id} className="checkbox-row" style={{ fontSize: '0.8rem' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextIds = checked
                                ? session.activeLorebookIds.filter((id) => id !== lb.id)
                                : [...session.activeLorebookIds, lb.id];
                              onUpdateSession({
                                ...session,
                                activeLorebookIds: nextIds,
                                updatedAt: Date.now(),
                              });
                            }}
                          />
                          <span dir="auto" style={{ color: 'var(--text-secondary)' }}>
                            {lb.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 10 }}>
                  <div className="form-label" style={{ marginBottom: 6 }}>
                    {t.chat.triggeredEntries}
                  </div>
                  {!assembledPrompt || assembledPrompt.triggeredEntries.length === 0 ? (
                    <span className="form-hint">{t.chat.noTriggeredEntries}</span>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {assembledPrompt.triggeredEntries.map((item) => (
                        <div key={item.entry.id} className="triggered-item">
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }} dir="auto">
                            {item.entry.name}
                          </div>
                          <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', marginTop: 2 }}>
                            {item.matchedKeys.join(', ')} (~{item.estimatedTokens}t)
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Accordion 3: Session Memory & Author's Note */}
          <div className="accordion-section">
            <button className="accordion-trigger" onClick={() => setOpenMemoryAcc((v) => !v)}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Brain size={13} />
                {t.chat.sessionMemoryTitle}
              </span>
              {openMemoryAcc ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {openMemoryAcc && (
              <div className="accordion-body">
                <div className="form-group">
                  <label className="form-label">{t.chat.sessionSummaryLabel}</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: 80, fontSize: '0.8rem' }}
                    dir="auto"
                    placeholder={t.chat.sessionSummaryPlaceholder}
                    value={session.sessionMemory ?? ''}
                    onChange={(e) =>
                      onUpdateSession({
                        ...session,
                        sessionMemory: e.target.value,
                        updatedAt: Date.now(),
                      })
                    }
                  />
                  <button
                    className="btn btn-sm"
                    disabled={isSummarizing || isStreaming || session.messages.length === 0}
                    onClick={handleAutoSummarize}
                  >
                    <Wand2 size={12} />
                    <span>{isSummarizing ? t.chat.summarizing : t.chat.autoSummarizeBtn}</span>
                  </button>
                  {summarizeError && (
                    <span style={{ fontSize: '0.74rem', color: '#f87171' }}>{summarizeError}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">{t.chat.authorsNoteLabel}</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: 64, fontSize: '0.8rem' }}
                    dir="auto"
                    placeholder={t.chat.authorsNotePlaceholder}
                    value={session.authorsNote ?? ''}
                    onChange={(e) =>
                      onUpdateSession({
                        ...session,
                        authorsNote: e.target.value,
                        updatedAt: Date.now(),
                      })
                    }
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span className="form-hint">{t.chat.authorsNoteDepth}</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      dir="ltr"
                      className="form-input"
                      style={{ width: 60, height: 30, fontSize: '0.78rem', padding: '0 8px' }}
                      value={session.authorsNoteDepth ?? 2}
                      onChange={(e) =>
                        onUpdateSession({
                          ...session,
                          authorsNoteDepth: Math.max(1, Math.min(6, parseInt(e.target.value || '2', 10))),
                          updatedAt: Date.now(),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Accordion 4: Quick Powers */}
          {character.shortcuts.length > 0 && (
            <div className="accordion-section">
              <button className="accordion-trigger" onClick={() => setOpenPowersAcc((v) => !v)}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Zap size={13} />
                  {t.chat.quickPowers}
                </span>
                <span className="mono-badge">{character.shortcuts.length}</span>
              </button>
              {openPowersAcc && (
                <div className="accordion-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {character.shortcuts.map((sc) => (
                      <div key={sc.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          className="power-chip"
                          style={{ flex: 1, justifyContent: 'flex-start', overflow: 'hidden' }}
                          title={sc.content}
                          onClick={() => setInput((prev) => (prev ? `${prev} ${sc.content}` : sc.content))}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {sc.label || sc.content.slice(0, 18)}
                          </span>
                        </button>
                        <button
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          title={t.chat.sendPower}
                          disabled={isStreaming}
                          onClick={() => handleSendMessage(sc.content)}
                        >
                          <Send size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      )}

      <ContextInspectorModal
        isOpen={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        assembled={assembledPrompt}
        t={t}
      />
    </div>
  );
};
