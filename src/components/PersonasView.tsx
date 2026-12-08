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
      <div className="studio-container">
        <div className="studio-header">
          <h2 className="studio-title">{t.personas.title}</h2>
          <button className="btn btn-primary" onClick={handleCreateNew}>
            <Plus size={14} />
            <span>{t.personas.createNew}</span>
          </button>
        </div>

        <div className="studio-split">
          <div className="list-panel">
            {personas.map((p) => (
              <div
                key={p.id}
                className={`list-item-card ${selectedId === p.id ? 'active' : ''}`}
                onClick={() => selectPersona(p)}
              >
                <div className="avatar-frame">
                  {p.avatar ? <img src={p.avatar} alt={p.name} /> : <User size={16} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.84rem' }} dir="auto">
                    {p.name}
                  </div>
                  {p.universe && (
                    <div className="persona-universe-badge" dir="auto">
                      {p.universe}
                    </div>
                  )}
                  {p.pronouns && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {p.pronouns}
                    </div>
                  )}
                </div>
                {activePersonaId === p.id && <span className="accent-badge">{t.personas.activeBadge}</span>}
              </div>
            ))}
          </div>

          {draft ? (
            <div className="flat-panel">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar-frame lg">
                    {draft.avatar ? <img src={draft.avatar} alt={draft.name} /> : <User size={22} />}
                  </div>
                  <label className="btn btn-sm">
                    <Upload size={13} />
                    <span>{t.characters.uploadAvatar}</span>
                    <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                  </label>
                </div>

                <div className="studio-actions">
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      await handleSave();
                      await onSetActivePersona(draft.id);
                    }}
                  >
                    <CheckCircle2 size={13} />
                    <span>{t.personas.setActive}</span>
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={handleDelete}>
                    <Trash2 size={13} />
                    <span>{t.common.delete}</span>
                  </button>
                  <button className="btn btn-sm btn-primary" onClick={handleSave}>
                    <Save size={13} />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              </div>

              {savedNotice && <div className="notice-bar success">{t.personas.saveSuccess}</div>}

              <div className="form-grid-2">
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
                <span className="form-hint">{t.personas.hiddenStateHint}</span>
                <textarea
                  className="form-textarea"
                  dir="auto"
                  value={draft.hiddenState}
                  onChange={(e) => setDraft({ ...draft, hiddenState: e.target.value })}
                />
              </div>
            </div>
          ) : (
            <div className="flat-panel">
              <p className="form-hint">{t.common.none}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
