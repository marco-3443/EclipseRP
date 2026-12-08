import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  FileUp,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { parseCharacterCardFile } from '../services/importers';
import { CharacterCard, Lorebook, QuickShortcut, UserPersona } from '../types/models';

interface CharactersViewProps {
  characters: CharacterCard[];
  personas: UserPersona[];
  lorebooks: Lorebook[];
  initialSelectedId?: string;
  onSaveCharacter: (char: CharacterCard) => Promise<void>;
  onDeleteCharacter: (id: string) => Promise<void>;
  onStartChatWith: (char: CharacterCard) => void;
  onRestorePresetLibrary: () => Promise<void>;
  t: TranslationStrings;
}

function createBlankCharacter(): CharacterCard {
  const now = Date.now();
  return {
    id: `char-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: 'شخصية جديدة',
    title: '',
    avatar: '',
    systemRules: '',
    antiGodmodding: true,
    personality: '',
    scenario: '',
    firstGreeting: '',
    alternateGreetings: [],
    exampleDialogs: '',
    linkedLorebookIds: [],
    recommendedPersonaId: '',
    shortcuts: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const CharactersView: React.FC<CharactersViewProps> = ({
  characters,
  personas,
  lorebooks,
  initialSelectedId,
  onSaveCharacter,
  onDeleteCharacter,
  onStartChatWith,
  onRestorePresetLibrary,
  t,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId || characters[0]?.id || '');
  const [draft, setDraft] = useState<CharacterCard | null>(
    characters.find((c) => c.id === initialSelectedId) ?? characters[0] ?? null
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    if (initialSelectedId) {
      const target = characters.find((c) => c.id === initialSelectedId);
      if (target) {
        setSelectedId(target.id);
        setDraft({
          ...target,
          alternateGreetings: [...(target.alternateGreetings ?? [])],
          shortcuts: [...target.shortcuts],
          linkedLorebookIds: [...target.linkedLorebookIds],
        });
      }
    }
  }, [initialSelectedId, characters]);

  const selectCharacter = (char: CharacterCard) => {
    setSelectedId(char.id);
    setDraft({
      ...char,
      alternateGreetings: [...(char.alternateGreetings ?? [])],
      shortcuts: [...char.shortcuts],
      linkedLorebookIds: [...char.linkedLorebookIds],
    });
    setStatusNotice(null);
  };

  const handleCreateNew = () => {
    const fresh = createBlankCharacter();
    setSelectedId(fresh.id);
    setDraft(fresh);
    setAdvancedOpen(false);
    setStatusNotice(null);
  };

  const handleImportCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await parseCharacterCardFile(file);
      await onSaveCharacter(imported);
      selectCharacter(imported);
      setStatusNotice({ text: `${t.library.importCardSuccess} ${imported.name}` });
      setTimeout(() => setStatusNotice(null), 3000);
    } catch {
      setStatusNotice({ text: t.library.importCardError, isError: true });
    }
    e.target.value = '';
  };

  const handleRestoreLibrary = async () => {
    await onRestorePresetLibrary();
    setStatusNotice({ text: t.library.restoreSuccess });
    setTimeout(() => setStatusNotice(null), 3000);
  };

  const handleDuplicate = async () => {
    if (!draft) return;
    const now = Date.now();
    const copy: CharacterCard = {
      ...draft,
      id: `char-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${draft.name} (Copy)`,
      isPreset: false,
      createdAt: now,
      updatedAt: now,
    };
    await onSaveCharacter(copy);
    selectCharacter(copy);
  };

  const handleSave = async () => {
    if (!draft) return;
    const updated: CharacterCard = {
      ...draft,
      alternateGreetings: (draft.alternateGreetings ?? []).map((g) => g.trim()).filter(Boolean),
      updatedAt: Date.now(),
    };
    await onSaveCharacter(updated);
    setDraft(updated);
    setStatusNotice({ text: t.characters.saveSuccess });
    setTimeout(() => setStatusNotice(null), 2200);
  };

  const handleDelete = async () => {
    if (!draft) return;
    await onDeleteCharacter(draft.id);
    const remaining = characters.filter((c) => c.id !== draft.id);
    if (remaining.length > 0) {
      selectCharacter(remaining[0]);
    } else {
      setSelectedId('');
      setDraft(null);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft({ ...draft, avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleLorebook = (bookId: string) => {
    if (!draft) return;
    const exists = draft.linkedLorebookIds.includes(bookId);
    const next = exists
      ? draft.linkedLorebookIds.filter((id) => id !== bookId)
      : [...draft.linkedLorebookIds, bookId];
    setDraft({ ...draft, linkedLorebookIds: next });
  };

  const addShortcut = () => {
    if (!draft) return;
    const next: QuickShortcut = {
      id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: '',
      content: '',
    };
    setDraft({ ...draft, shortcuts: [...draft.shortcuts, next] });
  };

  const updateShortcut = (id: string, field: 'label' | 'content', val: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      shortcuts: draft.shortcuts.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    });
  };

  const removeShortcut = (id: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      shortcuts: draft.shortcuts.filter((s) => s.id !== id),
    });
  };

  const addAlternateGreeting = () => {
    if (!draft) return;
    setDraft({
      ...draft,
      alternateGreetings: [...(draft.alternateGreetings ?? []), ''],
    });
  };

  const updateAlternateGreeting = (idx: number, value: string) => {
    if (!draft) return;
    const next = [...(draft.alternateGreetings ?? [])];
    next[idx] = value;
    setDraft({ ...draft, alternateGreetings: next });
  };

  const removeAlternateGreeting = (idx: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      alternateGreetings: (draft.alternateGreetings ?? []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="studio-page">
      <div className="studio-container">
        <div className="studio-header">
          <div>
            <h2 className="studio-title">{t.characters.title}</h2>
            <p className="studio-subtitle">{t.characters.standaloneHint}</p>
          </div>
          <div className="studio-actions">
            <label className="btn">
              <FileUp size={14} />
              <span>{t.characters.importCard}</span>
              <input type="file" accept=".json,.png" hidden onChange={handleImportCard} />
            </label>
            <button className="btn" onClick={handleRestoreLibrary}>
              <RotateCcw size={14} />
              <span>{t.characters.restoreLibrary}</span>
            </button>
            <button className="btn btn-primary" onClick={handleCreateNew}>
              <Plus size={14} />
              <span>{t.characters.createNew}</span>
            </button>
          </div>
        </div>

        <div className="studio-split">
          <div className="list-panel">
            {characters.length === 0 ? (
              <p className="form-hint" style={{ padding: 8 }}>
                {t.characters.emptyList}
              </p>
            ) : (
              characters.map((char) => (
                <div
                  key={char.id}
                  className={`list-item-card ${selectedId === char.id ? 'active' : ''}`}
                  onClick={() => selectCharacter(char)}
                >
                  <div className="avatar-frame">
                    {char.avatar ? <img src={char.avatar} alt={char.name} /> : <User size={16} />}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.84rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      dir="auto"
                    >
                      {char.name}
                    </div>
                    {char.title && (
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        dir="auto"
                      >
                        {char.title}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {draft ? (
            <div className="flat-panel">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar-frame lg">
                    {draft.avatar ? <img src={draft.avatar} alt={draft.name} /> : <User size={22} />}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <label className="btn btn-sm">
                      <Upload size={13} />
                      <span>{t.characters.uploadAvatar}</span>
                      <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                    </label>
                    {draft.avatar && (
                      <button className="btn btn-sm" onClick={() => setDraft({ ...draft, avatar: '' })}>
                        {t.characters.clearAvatar}
                      </button>
                    )}
                  </div>
                </div>

                <div className="studio-actions">
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      await handleSave();
                      onStartChatWith({ ...draft, updatedAt: Date.now() });
                    }}
                  >
                    <MessageSquarePlus size={13} />
                    <span>{t.characters.startChat}</span>
                  </button>
                  <button className="btn btn-sm" onClick={handleDuplicate}>
                    <Copy size={13} />
                    <span>{t.characters.duplicate}</span>
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={handleDelete}>
                    <Trash2 size={13} />
                    <span>{t.characters.delete}</span>
                  </button>
                  <button className="btn btn-sm btn-primary" onClick={handleSave}>
                    <Save size={13} />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              </div>

              {statusNotice && (
                <div className={`notice-bar ${statusNotice.isError ? 'error' : 'success'}`}>
                  {statusNotice.text}
                </div>
              )}

              {/* Quick Standalone Bot Essentials (Name, Personality/Prompt, First Greeting) */}
              <div className="form-group">
                <label className="form-label">{t.characters.name}</label>
                <input
                  className="form-input"
                  dir="auto"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t.characters.personality}</label>
                <textarea
                  className="form-textarea"
                  dir="auto"
                  style={{ minHeight: 110 }}
                  value={draft.personality}
                  onChange={(e) => setDraft({ ...draft, personality: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t.characters.firstGreeting}</label>
                <textarea
                  className="form-textarea"
                  dir="auto"
                  style={{ minHeight: 120 }}
                  value={draft.firstGreeting}
                  onChange={(e) => setDraft({ ...draft, firstGreeting: e.target.value })}
                />
              </div>

              {/* Optional Collapsible Advanced World / Lorebook / Powers Settings */}
              <div
                style={{
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-canvas)',
                }}
              >
                <button
                  type="button"
                  className="accordion-trigger"
                  onClick={() => setAdvancedOpen((v) => !v)}
                >
                  <span>{t.characters.advancedWorldSettings}</span>
                  {advancedOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {advancedOpen && (
                  <div
                    style={{
                      padding: '12px 14px 16px',
                      borderTop: '1px solid var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label className="form-label">{t.characters.charTitle}</label>
                        <input
                          className="form-input"
                          dir="auto"
                          value={draft.title}
                          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.characters.recommendedPersona}</label>
                        <select
                          className="form-select"
                          value={draft.recommendedPersonaId || ''}
                          onChange={(e) =>
                            setDraft({ ...draft, recommendedPersonaId: e.target.value })
                          }
                        >
                          <option value="">{t.common.none}</option>
                          {personas.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sub-card">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={draft.antiGodmodding}
                          onChange={(e) =>
                            setDraft({ ...draft, antiGodmodding: e.target.checked })
                          }
                        />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>
                            {t.characters.antiGodmodding}
                          </div>
                          <div className="form-hint">{t.characters.antiGodmoddingDesc}</div>
                        </div>
                      </label>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.characters.systemRules}</label>
                      <textarea
                        className="form-textarea"
                        dir="auto"
                        value={draft.systemRules}
                        onChange={(e) => setDraft({ ...draft, systemRules: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.characters.scenario}</label>
                      <textarea
                        className="form-textarea"
                        dir="auto"
                        value={draft.scenario}
                        onChange={(e) => setDraft({ ...draft, scenario: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label className="form-label">{t.characters.alternateGreetings}</label>
                        <button className="btn btn-sm" onClick={addAlternateGreeting}>
                          <Plus size={13} />
                          <span>{t.characters.addGreeting}</span>
                        </button>
                      </div>
                      {(draft.alternateGreetings ?? []).length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {(draft.alternateGreetings ?? []).map((alt, idx) => (
                            <div key={idx} className="sub-card">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="mono-badge">
                                  {t.characters.greetingIndexLabel} #{idx + 2}
                                </span>
                                <button
                                  className="icon-btn danger"
                                  onClick={() => removeAlternateGreeting(idx)}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                              <textarea
                                className="form-textarea"
                                dir="auto"
                                value={alt}
                                onChange={(e) => updateAlternateGreeting(idx, e.target.value)}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.characters.exampleDialogs}</label>
                      <textarea
                        className="form-textarea"
                        dir="auto"
                        value={draft.exampleDialogs}
                        onChange={(e) => setDraft({ ...draft, exampleDialogs: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.characters.linkedLorebooks}</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {lorebooks.length === 0 ? (
                          <span className="form-hint">{t.common.none}</span>
                        ) : (
                          lorebooks.map((lb) => (
                            <label
                              key={lb.id}
                              className="sub-card checkbox-row"
                              style={{ padding: '8px 12px' }}
                            >
                              <input
                                type="checkbox"
                                checked={draft.linkedLorebookIds.includes(lb.id)}
                                onChange={() => toggleLorebook(lb.id)}
                              />
                              <span style={{ fontSize: '0.82rem' }} dir="auto">
                                {lb.name}
                              </span>
                            </label>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label className="form-label">{t.characters.shortcuts}</label>
                        <button className="btn btn-sm" onClick={addShortcut}>
                          <Plus size={13} />
                          <span>{t.characters.addShortcut}</span>
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {draft.shortcuts.map((sc) => (
                          <div
                            key={sc.id}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '1fr 2fr auto',
                              gap: 8,
                              alignItems: 'center',
                            }}
                          >
                            <input
                              className="form-input"
                              dir="auto"
                              placeholder={t.characters.shortcutLabel}
                              value={sc.label}
                              onChange={(e) => updateShortcut(sc.id, 'label', e.target.value)}
                            />
                            <input
                              className="form-input"
                              dir="auto"
                              placeholder={t.characters.shortcutContent}
                              value={sc.content}
                              onChange={(e) => updateShortcut(sc.id, 'content', e.target.value)}
                            />
                            <button
                              className="icon-btn danger"
                              onClick={() => removeShortcut(sc.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flat-panel">
              <p className="form-hint">{t.characters.emptyList}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
