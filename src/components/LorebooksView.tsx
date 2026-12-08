import React, { useState } from 'react';
import { BookOpen, Download, FileUp, Plus, Save, Search, Trash2 } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { parseJsonToLorebook, parseObsidianMarkdownToEntries } from '../services/importers';
import { Lorebook, LorebookEntry, LorebookTag } from '../types/models';

interface LorebooksViewProps {
  lorebooks: Lorebook[];
  onSaveLorebook: (book: Lorebook) => Promise<void>;
  onDeleteLorebook: (id: string) => Promise<void>;
  t: TranslationStrings;
}

const ALL_TAGS: LorebookTag[] = [
  'Character',
  'Location',
  'Magic',
  'Faction',
  'Lore',
  'Secret',
  'World',
  'Relationship',
  'Item',
];

function createBlankLorebook(): Lorebook {
  const now = Date.now();
  return {
    id: `lore-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: 'موسوعة عالم جديدة',
    description: '',
    entries: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const LorebooksView: React.FC<LorebooksViewProps> = ({
  lorebooks,
  onSaveLorebook,
  onDeleteLorebook,
  t,
}) => {
  const [selectedId, setSelectedId] = useState<string>(lorebooks[0]?.id ?? '');
  const [draft, setDraft] = useState<Lorebook | null>(lorebooks[0] ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<'ALL' | LorebookTag>('ALL');
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const selectBook = (book: Lorebook) => {
    setSelectedId(book.id);
    setDraft({ ...book, entries: book.entries.map((e) => ({ ...e, keys: [...e.keys] })) });
    setTagFilter('ALL');
    setStatusMsg(null);
  };

  const handleCreateBook = () => {
    const fresh = createBlankLorebook();
    setSelectedId(fresh.id);
    setDraft(fresh);
    setStatusMsg(null);
  };

  const handleSave = async () => {
    if (!draft) return;
    const cleanedEntries = draft.entries.map((e) => ({
      ...e,
      keys: e.keys.map((k) => k.trim()).filter(Boolean),
    }));
    const updated: Lorebook = { ...draft, entries: cleanedEntries, updatedAt: Date.now() };
    await onSaveLorebook(updated);
    setDraft(updated);
    setStatusMsg({ text: t.common.save });
    setTimeout(() => setStatusMsg(null), 2000);
  };

  const handleDeleteBook = async () => {
    if (!draft) return;
    await onDeleteLorebook(draft.id);
    const remaining = lorebooks.filter((b) => b.id !== draft.id);
    if (remaining.length > 0) {
      selectBook(remaining[0]);
    } else {
      setSelectedId('');
      setDraft(null);
    }
  };

  const addEntry = () => {
    if (!draft) return;
    const entry: LorebookEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: 'مدخل جديد',
      tag: tagFilter === 'ALL' ? 'Lore' : tagFilter,
      keys: [],
      content: '',
      enabled: true,
    };
    setDraft({ ...draft, entries: [entry, ...draft.entries] });
  };

  const updateEntry = (id: string, patch: Partial<LorebookEntry>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      entries: draft.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeEntry = (id: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      entries: draft.entries.filter((e) => e.id !== id),
    });
  };

  const handleImportMarkdown = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsedEntries = parseObsidianMarkdownToEntries(text, file.name);
      if (draft) {
        const updated = {
          ...draft,
          entries: [...parsedEntries, ...draft.entries],
          updatedAt: Date.now(),
        };
        setDraft(updated);
        await onSaveLorebook(updated);
      } else {
        const fresh = createBlankLorebook();
        fresh.name = file.name.replace(/\.md$/i, '');
        fresh.entries = parsedEntries;
        await onSaveLorebook(fresh);
        selectBook(fresh);
      }
      setStatusMsg({ text: `${t.lorebooks.importSuccess} (${parsedEntries.length})` });
    } catch {
      setStatusMsg({ text: t.lorebooks.importError, isError: true });
    }
    e.target.value = '';
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const importedBook = parseJsonToLorebook(text, file.name);
      await onSaveLorebook(importedBook);
      selectBook(importedBook);
      setStatusMsg({ text: `${t.lorebooks.importSuccess} (${importedBook.entries.length})` });
    } catch {
      setStatusMsg({ text: t.lorebooks.importError, isError: true });
    }
    e.target.value = '';
  };

  const handleExportJson = () => {
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredEntries =
    draft?.entries.filter((entry) => {
      if (tagFilter !== 'ALL' && entry.tag !== tagFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.keys.some((k) => k.toLowerCase().includes(q)) ||
        entry.content.toLowerCase().includes(q)
      );
    }) ?? [];

  return (
    <div className="studio-page">
      <div className="studio-container">
        <div className="studio-header">
          <h2 className="studio-title">{t.lorebooks.title}</h2>
          <div className="studio-actions">
            <label className="btn">
              <FileUp size={14} />
              <span>{t.lorebooks.importMd}</span>
              <input type="file" accept=".md,.markdown,.txt" hidden onChange={handleImportMarkdown} />
            </label>
            <label className="btn">
              <FileUp size={14} />
              <span>{t.lorebooks.importJson}</span>
              <input type="file" accept=".json" hidden onChange={handleImportJson} />
            </label>
            <button className="btn btn-primary" onClick={handleCreateBook}>
              <Plus size={14} />
              <span>{t.lorebooks.createNew}</span>
            </button>
          </div>
        </div>

        <div className="studio-split">
          <div className="list-panel">
            {lorebooks.map((book) => (
              <div
                key={book.id}
                className={`list-item-card ${selectedId === book.id ? 'active' : ''}`}
                onClick={() => selectBook(book)}
              >
                <BookOpen size={16} color="var(--text-secondary)" />
                <div style={{ flex: 1, minWidth: 0 }}>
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
                    {book.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {book.entries.length} {t.lorebooks.entries}
                  </div>
                </div>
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
                  gap: 8,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <strong style={{ fontSize: '0.96rem' }} dir="auto">
                  {draft.name}
                </strong>
                <div className="studio-actions">
                  <button className="btn btn-sm" onClick={handleExportJson}>
                    <Download size={13} />
                    <span>{t.lorebooks.exportJson}</span>
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={handleDeleteBook}>
                    <Trash2 size={13} />
                    <span>{t.common.delete}</span>
                  </button>
                  <button className="btn btn-sm btn-primary" onClick={handleSave}>
                    <Save size={13} />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              </div>

              {statusMsg && (
                <div className={`notice-bar ${statusMsg.isError ? 'error' : 'success'}`}>
                  {statusMsg.text}
                </div>
              )}

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.lorebooks.bookName}</label>
                  <input
                    className="form-input"
                    dir="auto"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.lorebooks.bookDesc}</label>
                  <input
                    className="form-input"
                    dir="auto"
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  />
                </div>
              </div>

              {/* Search + Tag Filter Bar */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                  <Search
                    size={14}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      insetInlineStart: 10,
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    className="form-input"
                    style={{ paddingInlineStart: 32 }}
                    placeholder={t.lorebooks.searchEntries}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="form-select"
                  style={{ width: 160 }}
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value as 'ALL' | LorebookTag)}
                >
                  <option value="ALL">All Tags ({draft.entries.length})</option>
                  {ALL_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {t.tags[tag]}
                    </option>
                  ))}
                </select>
                <button className="btn btn-primary" onClick={addEntry}>
                  <Plus size={14} />
                  <span>{t.lorebooks.addEntry}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredEntries.map((entry) => (
                  <div key={entry.id} className="sub-card" style={{ gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <label className="checkbox-row" style={{ fontSize: '0.78rem', alignItems: 'center' }}>
                        <input
                          type="checkbox"
                          checked={entry.enabled}
                          onChange={(e) => updateEntry(entry.id, { enabled: e.target.checked })}
                        />
                        <span>{t.lorebooks.enabled}</span>
                      </label>
                      <input
                        className="form-input"
                        style={{ flex: 1, minWidth: 160, height: 34 }}
                        dir="auto"
                        placeholder={t.lorebooks.entryName}
                        value={entry.name}
                        onChange={(e) => updateEntry(entry.id, { name: e.target.value })}
                      />
                      <select
                        className="form-select"
                        style={{ width: 140, height: 34 }}
                        value={entry.tag}
                        onChange={(e) => updateEntry(entry.id, { tag: e.target.value as LorebookTag })}
                      >
                        {ALL_TAGS.map((tag) => (
                          <option key={tag} value={tag}>
                            {t.tags[tag]}
                          </option>
                        ))}
                      </select>
                      <button className="icon-btn danger" onClick={() => removeEntry(entry.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {t.lorebooks.triggerKeys}{' '}
                        <span className="form-hint">({t.lorebooks.triggerKeysHint})</span>
                      </label>
                      <input
                        className="form-input"
                        style={{ height: 34, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                        dir="auto"
                        value={entry.keys.join(',')}
                        onChange={(e) =>
                          updateEntry(entry.id, {
                            keys: e.target.value.split(/[,،]/),
                          })
                        }
                        onBlur={(e) =>
                          updateEntry(entry.id, {
                            keys: e.target.value
                              .split(/[,،]+/)
                              .map((k) => k.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.lorebooks.entryContent}</label>
                      <textarea
                        className="form-textarea"
                        dir="auto"
                        value={entry.content}
                        onChange={(e) => updateEntry(entry.id, { content: e.target.value })}
                      />
                    </div>
                  </div>
                ))}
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
