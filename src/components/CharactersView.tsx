import React, { useEffect, useState } from 'react';
import {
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
      <div className="studio-header">
        <h2 className="studio-title">{t.characters.title}</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn">
            <FileUp size={15} />
            {t.characters.importCard}
            <input type="file" accept=".json,.png" hidden onChange={handleImportCard} />
          </label>
          <button className="btn btn-cyan" onClick={handleRestoreLibrary}>
            <RotateCcw size={15} />
            {t.characters.restoreLibrary}
          </button>
          <button className="btn btn-primary" onClick={handleCreateNew}>
            <Plus size={16} />
            {t.characters.createNew}
          </button>
        </div>
      </div>

      <div className="studio-grid">
        <div className="list-panel">
          {characters.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', padding: 8 }}>
              {t.characters.emptyList}
            </p>
          ) : (
            characters.map((char) => (
              <div
                key={char.id}
                className={`list-card ${selectedId === char.id ? 'active' : ''}`}
                onClick={() => selectCharacter(char)}
              >
                <div className="avatar-circle">
                  {char.avatar ? <img src={char.avatar} alt={char.name} /> : <User size={18} />}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{char.name}</div>
                  {char.title && (
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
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
          <div className="editor-panel">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="avatar-circle lg">
                  {draft.avatar ? <img src={draft.avatar} alt={draft.name} /> : <User size={26} />}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <label className="btn">
                    <Upload size={15} />
                    {t.characters.uploadAvatar}
                    <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                  </label>
                  {draft.avatar && (
                    <button className="btn" onClick={() => setDraft({ ...draft, avatar: '' })}>
                      {t.characters.clearAvatar}
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-cyan"
                  onClick={async () => {
                    await handleSave();
                    onStartChatWith({ ...draft, updatedAt: Date.now() });
                  }}
                >
                  <MessageSquarePlus size={15} />
                  {t.characters.startChat}
                </button>
                <button className="btn" onClick={handleDuplicate}>
                  <Copy size={15} />
                  {t.characters.duplicate}
                </button>
                <button className="btn btn-danger" onClick={handleDelete}>
                  <Trash2 size={15} />
                  {t.characters.delete}
                </button>
                <button className="btn btn-primary" onClick={handleSave}>
                  <Save size={15} />
                  {t.common.save}
                </button>
              </div>
            </div>

            {statusNotice && (
              <div
                style={{
                  color: statusNotice.isError ? 'var(--status-err)' : 'var(--status-ok)',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
              >
                {statusNotice.isError ? '✕ ' : '✓ '}
                {statusNotice.text}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
                <label className="form-label">{t.characters.charTitle}</label>
                <input
                  className="form-input"
                  dir="auto"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </div>
            </div>

            <div className="drawer-card">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={draft.antiGodmodding}
                  onChange={(e) => setDraft({ ...draft, antiGodmodding: e.target.checked })}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {t.characters.antiGodmodding}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {t.characters.antiGodmoddingDesc}
                  </div>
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
              <label className="form-label">{t.characters.personality}</label>
              <textarea
                className="form-textarea"
                dir="auto"
                value={draft.personality}
                onChange={(e) => setDraft({ ...draft, personality: e.target.value })}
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
              <label className="form-label">{t.characters.firstGreeting}</label>
              <textarea
                className="form-textarea"
                dir="auto"
                style={{ minHeight: 120 }}
                value={draft.firstGreeting}
                onChange={(e) => setDraft({ ...draft, firstGreeting: e.target.value })}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label className="form-label">{t.characters.alternateGreetings}</label>
                <button className="btn" onClick={addAlternateGreeting}>
                  <Plus size={14} />
                  {t.characters.addGreeting}
                </button>
              </div>
              {(draft.alternateGreetings ?? []).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(draft.alternateGreetings ?? []).map((alt, idx) => (
                    <div key={idx} className="drawer-card" style={{ gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="form-label">
                          {t.characters.greetingIndexLabel} #{idx + 2}
                        </span>
                        <button className="icon-btn danger" onClick={() => removeAlternateGreeting(idx)}>
                          <Trash2 size={14} />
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
              <label className="form-label">{t.characters.recommendedPersona}</label>
              <select
                className="form-select"
                value={draft.recommendedPersonaId || ''}
                onChange={(e) => setDraft({ ...draft, recommendedPersonaId: e.target.value })}
              >
                <option value="">{t.common.none}</option>
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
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
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {lorebooks.length === 0 ? (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    {t.common.none}
                  </span>
                ) : (
                  lorebooks.map((lb) => (
                    <label key={lb.id} className="drawer-card checkbox-row" style={{ padding: '8px 12px' }}>
                      <input
                        type="checkbox"
                        checked={draft.linkedLorebookIds.includes(lb.id)}
                        onChange={() => toggleLorebook(lb.id)}
                      />
                      <span style={{ fontSize: '0.85rem' }}>{lb.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label className="form-label">{t.characters.shortcuts}</label>
                <button className="btn" onClick={addShortcut}>
                  <Plus size={14} />
                  {t.characters.addShortcut}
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
                    <button className="icon-btn danger" onClick={() => removeShortcut(sc.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="editor-panel">
            <p style={{ color: 'var(--text-muted)' }}>{t.characters.emptyList}</p>
          </div>
        )}
      </div>
    </div>
  );
};
