import React, { useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2, Upload, User } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { UserPersona } from '../types/models';

interface PersonasViewProps {
  personas: UserPersona[];
  activePersonaId: string;
  onSavePersona: (persona: UserPersona) => Promise<void>;
  onDeletePersona: (id: string) => Promise<void>;
  onSetActivePersona: (id: string) => Promise<void>;
  t: TranslationStrings;
}

function createBlankPersona(): UserPersona {
  const now = Date.now();
  return {
    id: `persona-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: 'بيرسونا جديدة',
    pronouns: '',
    universe: '',
    avatar: '',
    publicDescription: '',
    hiddenState: '',
    createdAt: now,
    updatedAt: now,
  };
}

export const PersonasView: React.FC<PersonasViewProps> = ({
  personas,
  activePersonaId,
  onSavePersona,
  onDeletePersona,
  onSetActivePersona,
  t,
}) => {
  const [selectedId, setSelectedId] = useState<string>(activePersonaId || personas[0]?.id || '');
  const [draft, setDraft] = useState<UserPersona | null>(
    personas.find((p) => p.id === activePersonaId) ?? personas[0] ?? null
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const selectPersona = (p: UserPersona) => {
    setSelectedId(p.id);
    setDraft({ ...p });
    setSavedNotice(false);
  };

  const handleCreateNew = () => {
    const fresh = createBlankPersona();
    setSelectedId(fresh.id);
    setDraft(fresh);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    if (!draft) return;
    const updated = { ...draft, updatedAt: Date.now() };
    await onSavePersona(updated);
    setDraft(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleDelete = async () => {
    if (!draft) return;
    await onDeletePersona(draft.id);
    const remaining = personas.filter((p) => p.id !== draft.id);
    if (remaining.length > 0) {
      selectPersona(remaining[0]);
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

  return (
    <div className="studio-page">
      <div className="studio-header">
        <h2 className="studio-title">{t.personas.title}</h2>
        <button className="btn btn-primary" onClick={handleCreateNew}>
          <Plus size={16} />
          {t.personas.createNew}
        </button>
      </div>

      <div className="studio-grid">
        <div className="list-panel">
          {personas.map((p) => (
            <div
              key={p.id}
              className={`list-card ${selectedId === p.id ? 'active' : ''}`}
              onClick={() => selectPersona(p)}
            >
              <div className="avatar-circle">
                {p.avatar ? <img src={p.avatar} alt={p.name} /> : <User size={18} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }} dir="auto">
                  {p.name}
                </div>
                {p.universe && (
                  <div className="persona-universe-badge" dir="auto">
                    {p.universe}
                  </div>
                )}
                {p.pronouns && (
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {p.pronouns}
                  </div>
                )}
              </div>
              {activePersonaId === p.id && <span className="tag-badge">{t.personas.activeBadge}</span>}
            </div>
          ))}
        </div>

        {draft ? (
          <div className="editor-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="avatar-circle lg">
                  {draft.avatar ? <img src={draft.avatar} alt={draft.name} /> : <User size={26} />}
                </div>
                <label className="btn">
                  <Upload size={15} />
                  {t.characters.uploadAvatar}
                  <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                </label>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-cyan"
                  onClick={async () => {
                    await handleSave();
                    await onSetActivePersona(draft.id);
                  }}
                >
                  <CheckCircle2 size={15} />
                  {t.personas.setActive}
                </button>
                <button className="btn btn-danger" onClick={handleDelete}>
                  <Trash2 size={15} />
                  {t.common.delete}
                </button>
                <button className="btn btn-primary" onClick={handleSave}>
                  <Save size={15} />
                  {t.common.save}
                </button>
              </div>
            </div>

            {savedNotice && (
              <div style={{ color: 'var(--status-ok)', fontSize: '0.86rem', fontWeight: 600 }}>
                ✓ {t.personas.saveSuccess}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">{t.personas.name}</label>
                <input
                  className="form-input"
                  dir="auto"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.personas.pronouns}</label>
                <input
                  className="form-input"
                  dir="auto"
                  value={draft.pronouns}
                  onChange={(e) => setDraft({ ...draft, pronouns: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t.personas.universe}</label>
              <input
                className="form-input"
                dir="auto"
                placeholder={t.personas.universePlaceholder}
                value={draft.universe ?? ''}
                onChange={(e) => setDraft({ ...draft, universe: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.personas.publicDesc}</label>
              <textarea
                className="form-textarea"
                dir="auto"
                value={draft.publicDescription}
                onChange={(e) => setDraft({ ...draft, publicDescription: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.personas.hiddenState}</label>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {t.personas.hiddenStateHint}
              </span>
              <textarea
                className="form-textarea"
                dir="auto"
                value={draft.hiddenState}
                onChange={(e) => setDraft({ ...draft, hiddenState: e.target.value })}
              />
            </div>
          </div>
        ) : (
          <div className="editor-panel">
            <p style={{ color: 'var(--text-muted)' }}>{t.common.none}</p>
          </div>
        )}
      </div>
    </div>
  );
};
