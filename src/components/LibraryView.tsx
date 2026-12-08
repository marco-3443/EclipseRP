import React, { useState } from 'react';
import {
  BookOpen,
  Edit3,
  FileUp,
  Library,
  MessageSquarePlus,
  RotateCcw,
  Sparkles,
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

  // Show preset worlds first, then user-created characters
  const sortedCharacters = [...characters].sort((a, b) => {
    if (a.isPreset && !b.isPreset) return -1;
    if (!a.isPreset && b.isPreset) return 1;
    return b.updatedAt - a.updatedAt;
  });

  return (
    <div className="studio-page">
      <div className="studio-header">
        <div>
          <h2 className="studio-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Library size={22} color="var(--accent-cyan)" />
            {t.library.title}
          </h2>
          <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            {t.library.subtitle}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn">
            <FileUp size={15} />
            {t.library.importCard}
            <input type="file" accept=".json,.png" hidden onChange={handleImportCard} />
          </label>
          <button className="btn btn-cyan" disabled={restoring} onClick={handleRestore}>
            <RotateCcw size={15} />
            {t.library.restorePresets}
          </button>
        </div>
      </div>

      {notice && (
        <div
          className="drawer-card"
          style={{
            marginBottom: 16,
            borderColor: notice.isError ? 'rgba(239, 68, 68, 0.45)' : 'rgba(16, 185, 129, 0.45)',
            color: notice.isError ? '#fca5a5' : 'var(--status-ok)',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          {notice.text}
        </div>
      )}

      <div className="library-grid">
        {sortedCharacters.map((char) => {
          const linkedPersona = personas.find((p) => p.id === char.recommendedPersonaId);
          const linkedBooks = lorebooks.filter((lb) => char.linkedLorebookIds.includes(lb.id));
          const totalEntries = linkedBooks.reduce((sum, lb) => sum + lb.entries.length, 0);
          const greetingsCount =
            (char.firstGreeting?.trim() ? 1 : 0) + (char.alternateGreetings?.length ?? 0);

          return (
            <div key={char.id} className="library-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div className="avatar-circle lg">
                  {char.avatar ? <img src={char.avatar} alt={char.name} /> : <User size={24} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className="tag-badge">
                      {char.isPreset ? t.library.presetBadge : t.library.customBadge}
                    </span>
                    {greetingsCount > 1 && (
                      <span
                        className="tag-badge"
                        style={{
                          background: 'var(--accent-violet-soft)',
                          color: 'var(--text-primary)',
                          borderColor: 'rgba(124, 92, 255, 0.4)',
                        }}
                      >
                        <Sparkles size={11} style={{ marginInlineEnd: 4 }} />
                        {greetingsCount} {t.library.greetingsCount}
                      </span>
                    )}
                  </div>
                  <h3 style={{ margin: '8px 0 4px', fontSize: '1.02rem', lineHeight: 1.35 }} dir="auto">
                    {char.name}
                  </h3>
                  {char.title && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} dir="auto">
                      {char.title}
                    </div>
                  )}
                </div>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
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
                  <span className="meta-chip" title={t.library.linkedPersona}>
                    <UserCheck size={13} color="var(--accent-cyan)" />
                    {linkedPersona.name}
                  </span>
                )}
                <span className="meta-chip">
                  <BookOpen size={13} color="var(--accent-violet)" />
                  {totalEntries} {t.library.entriesCount}
                </span>
                <span className="meta-chip">
                  <Zap size={13} color="var(--accent-cyan)" />
                  {char.shortcuts.length} {t.library.shortcutsCount}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => onStartChatWith(char)}
                >
                  <MessageSquarePlus size={15} />
                  {t.library.newChatWith}
                </button>
                <button
                  className="btn"
                  title={t.library.editWorld}
                  onClick={() => onEditCharacter(char.id)}
                >
                  <Edit3 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
