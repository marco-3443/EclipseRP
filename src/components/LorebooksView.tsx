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
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const selectBook = (book: Lorebook) => {
    setSelectedId(book.id);
    setDraft({ ...book, entries: book.entries.map((e) => ({ ...e, keys: [...e.keys] })) });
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
      tag: 'Lore',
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
      <div className="studio-header">
        <h2 className="studio-title">{t.lorebooks.title}</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn">
            <FileUp size={15} />
            {t.lorebooks.importMd}
            <input type="file" accept=".md,.markdown,.txt" hidden onChange={handleImportMarkdown} />
          </label>
          <label className="btn">
            <FileUp size={15} />
            {t.lorebooks.importJson}
            <input type="file" accept=".json" hidden onChange={handleImportJson} />
          </label>
          <button className="btn btn-primary" onClick={handleCreateBook}>
            <Plus size={16} />
            {t.lorebooks.createNew}
          </button>
        </div>
      </div>

      <div className="studio-grid">
        <div className="list-panel">
          {lorebooks.map((book) => (
            <div
              key={book.id}
              className={`list-card ${selectedId === book.id ? 'active' : ''}`}
              onClick={() => selectBook(book)}
            >
              <BookOpen size={18} color="var(--accent-cyan)" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{book.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {book.entries.length} {t.lorebooks.entries}
                </div>
              </div>
            </div>
          ))}
        </div>

        {draft ? (
          <div className="editor-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: '1.05rem' }}>{draft.name}</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn" onClick={handleExportJson}>
                  <Download size={15} />
                  {t.lorebooks.exportJson}
                </button>
                <button className="btn btn-danger" onClick={handleDeleteBook}>
                  <Trash2 size={15} />
                  {t.common.delete}
                </button>
                <button className="btn btn-primary" onClick={handleSave}>
                  <Save size={15} />
                  {t.common.save}
                </button>
              </div>
            </div>

            {statusMsg && (
              <div
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: statusMsg.isError ? 'var(--status-err)' : 'var(--status-ok)',
                }}
              >
                {statusMsg.text}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
                <Search
                  size={15}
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
              <button className="btn btn-cyan" onClick={addEntry}>
                <Plus size={15} />
                {t.lorebooks.addEntry}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredEntries.map((entry) => (
                <div key={entry.id} className="drawer-card" style={{ gap: 10 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label className="checkbox-row" style={{ fontSize: '0.82rem' }}>
                      <input
                        type="checkbox"
                        checked={entry.enabled}
                        onChange={(e) => updateEntry(entry.id, { enabled: e.target.checked })}
                      />
                      <span>{t.lorebooks.enabled}</span>
                    </label>
                    <input
                      className="form-input"
                      style={{ flex: 1, minWidth: 160 }}
                      dir="auto"
                      placeholder={t.lorebooks.entryName}
                      value={entry.name}
                      onChange={(e) => updateEntry(entry.id, { name: e.target.value })}
                    />
                    <select
                      className="form-select"
                      style={{ width: 150 }}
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
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      {t.lorebooks.triggerKeys}{' '}
                      <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
                        ({t.lorebooks.triggerKeysHint})
                      </span>
                    </label>
                    <input
                      className="form-input"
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
          <div className="editor-panel">
            <p style={{ color: 'var(--text-muted)' }}>{t.common.none}</p>
          </div>
        )}
      </div>
    </div>
  );
};
