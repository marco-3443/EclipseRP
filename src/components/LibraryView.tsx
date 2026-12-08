import React, { useState } from 'react';
import {
  BookOpen,
  Edit3,
  FileUp,
  MessageSquarePlus,
  RotateCcw,
  User,
  UserCheck,
  Zap,
} from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { parseCharacterCardFile } from '../services/importers';
import { getCleanDisplayName, resolveMacros } from '../services/macros';
import { CharacterCard, Lorebook, UserPersona } from '../types/models';

interface LibraryViewProps {
  characters: CharacterCard[];
  personas: UserPersona[];
  lorebooks: Lorebook[];
  onStartChatWith: (char: CharacterCard) => Promise<void>;
  onEditCharacter: (charId: string) => void;
  onImportCharacter: (char: CharacterCard) => Promise<void>;
  onRestorePresetLibrary: () => Promise<void>;
  t: TranslationStrings;
}

type LibraryFilter = 'all' | 'preset' | 'custom';

export const LibraryView: React.FC<LibraryViewProps> = ({
  characters,
  personas,
  lorebooks,
  onStartChatWith,
  onEditCharacter,
  onImportCharacter,
  onRestorePresetLibrary,
  t,
}) => {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const [restoring, setRestoring] = useState(false);

  const handleRestore = async () => {
    setRestoring(true);
    try {
      await onRestorePresetLibrary();
      setNotice({ text: t.library.restoreSuccess });
      setTimeout(() => setNotice(null), 3200);
    } finally {
      setRestoring(false);
    }
  };

  const handleImportCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await parseCharacterCardFile(file);
      await onImportCharacter(imported);
      setNotice({ text: `${t.library.importCardSuccess} ${imported.name}` });
      setTimeout(() => setNotice(null), 3200);
    } catch {
      setNotice({ text: t.library.importCardError, isError: true });
    }
    e.target.value = '';
  };

  const filteredCharacters = [...characters]
    .filter((c) => {
      if (filter === 'preset') return Boolean(c.isPreset);
      if (filter === 'custom') return !c.isPreset;
      return true;
    })
    .sort((a, b) => {
      if (a.isPreset && !b.isPreset) return -1;
      if (!a.isPreset && b.isPreset) return 1;
      return b.updatedAt - a.updatedAt;
    });

  return (
    <div className="studio-page">
      <div className="studio-container">
        <div className="studio-header">
          <div>
            <h2 className="studio-title">{t.library.title}</h2>
            <p className="studio-subtitle">{t.library.subtitle}</p>
          </div>

          <div className="studio-actions">
            <label className="btn">
              <FileUp size={14} />
              <span>{t.library.importCard}</span>
              <input type="file" accept=".json,.png" hidden onChange={handleImportCard} />
            </label>
            <button className="btn" disabled={restoring} onClick={handleRestore}>
              <RotateCcw size={14} />
              <span>{t.library.restorePresets}</span>
            </button>
          </div>
        </div>

        {/* Segmented Filter Tabs */}
        <div>
          <div className="segmented-control">
            <button
              className={`segmented-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({characters.length})
            </button>
            <button
              className={`segmented-tab ${filter === 'preset' ? 'active' : ''}`}
              onClick={() => setFilter('preset')}
            >
              {t.library.presetBadge} ({characters.filter((c) => c.isPreset).length})
            </button>
            <button
              className={`segmented-tab ${filter === 'custom' ? 'active' : ''}`}
              onClick={() => setFilter('custom')}
            >
              {t.library.customBadge} ({characters.filter((c) => !c.isPreset).length})
            </button>
          </div>
        </div>

        {notice && (
          <div className={`notice-bar ${notice.isError ? 'error' : 'success'}`}>
            {notice.text}
          </div>
        )}

        <div className="library-grid">
          {filteredCharacters.map((char) => {
            const linkedPersona = personas.find((p) => p.id === char.recommendedPersonaId);
            const linkedBooks = lorebooks.filter((lb) => char.linkedLorebookIds.includes(lb.id));
            const totalEntries = linkedBooks.reduce((sum, lb) => sum + lb.entries.length, 0);
            const greetingsCount =
              (char.firstGreeting?.trim() ? 1 : 0) + (char.alternateGreetings?.length ?? 0);

            return (
              <div key={char.id} className="library-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div className="avatar-frame lg">
                    {char.avatar ? <img src={char.avatar} alt={char.name} /> : <User size={22} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span className={char.isPreset ? 'accent-badge' : 'mono-badge'}>
                        {char.isPreset ? t.library.presetBadge : t.library.customBadge}
                      </span>
                      {greetingsCount > 1 && (
                        <span className="mono-badge">
                          {greetingsCount} {t.library.greetingsCount}
                        </span>
                      )}
                    </div>
                    <h3
                      style={{
                        margin: '8px 0 3px',
                        fontSize: '0.96rem',
                        fontWeight: 600,
                        lineHeight: 1.35,
                      }}
                      dir="auto"
                    >
                      {char.name}
                    </h3>
                    {char.title && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }} dir="auto">
                        {char.title}
                      </div>
                    )}
                  </div>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.65,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                  dir="auto"
                >
                  {resolveMacros(
                    char.scenario || char.personality,
                    getCleanDisplayName(char.name, 'fusha', 'Character'),
                    getCleanDisplayName(linkedPersona?.name, 'fusha', 'User')
                  )}
                </p>

                <div className="library-meta-row">
                  {linkedPersona && (
                    <span className="mono-badge" title={t.library.linkedPersona}>
                      <UserCheck size={11} />
                      {getCleanDisplayName(linkedPersona.name, 'fusha')}
                    </span>
                  )}
                  <span className="mono-badge">
                    <BookOpen size={11} />
                    {totalEntries} {t.library.entriesCount}
                  </span>
                  <span className="mono-badge">
                    <Zap size={11} />
                    {char.shortcuts.length} {t.library.shortcutsCount}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => onStartChatWith(char)}
                  >
                    <MessageSquarePlus size={14} />
                    <span>{t.library.newChatWith}</span>
                  </button>
                  <button
                    className="btn"
                    title={t.library.editWorld}
                    onClick={() => onEditCharacter(char.id)}
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
