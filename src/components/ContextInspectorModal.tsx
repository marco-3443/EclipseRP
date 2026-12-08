import React from 'react';
import { Eye, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { AssembledPrompt } from '../types/models';

interface ContextInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  assembled: AssembledPrompt | null;
  t: TranslationStrings;
}

export const ContextInspectorModal: React.FC<ContextInspectorModalProps> = ({
  isOpen,
  onClose,
  assembled,
  t,
}) => {
  if (!isOpen || !assembled) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 860 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Eye size={20} color="#7c5cff" />
            <strong>{t.inspector.title}</strong>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t.inspector.close}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
            }}
          >
            <div className="drawer-card">
              <span className="form-label">{t.inspector.totalTokens}</span>
              <strong style={{ color: 'var(--accent-cyan)', fontSize: '1.1rem' }}>
                ~{assembled.totalEstimatedTokens}
              </strong>
            </div>
            <div className="drawer-card">
              <span className="form-label">{t.inspector.systemTokens}</span>
              <strong>~{assembled.systemTokens}</strong>
            </div>
            <div className="drawer-card">
              <span className="form-label">{t.inspector.loreTokens}</span>
              <strong>~{assembled.lorebookTokens}</strong>
            </div>
            <div className="drawer-card">
              <span className="form-label">{t.inspector.historyTokens}</span>
              <strong>~{assembled.historyTokens}</strong>
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">{t.inspector.triggeredList}</span>
            {assembled.triggeredEntries.length === 0 ? (
              <div className="drawer-card" style={{ color: 'var(--text-muted)' }}>
                {t.chat.noTriggeredEntries}
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {assembled.triggeredEntries.map((item) => (
                  <span key={item.entry.id} className="tag-badge">
                    {item.entry.name} ({item.matchedKeys.join(', ')})
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <span className="form-label">{t.inspector.rawMessages}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {assembled.messages.map((m, i) => (
                <div key={i} className="drawer-card">
                  <div className="drawer-label">
                    <span className="tag-badge">{m.role.toUpperCase()}</span>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: '0.82rem',
                      lineHeight: 1.55,
                      color: 'var(--text-primary)',
                    }}
                    dir="auto"
                  >
                    {m.content}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
