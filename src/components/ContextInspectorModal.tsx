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
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Eye size={16} color="var(--text-secondary)" />
            <strong style={{ fontSize: '0.9rem' }}>{t.inspector.title}</strong>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t.inspector.close}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-grid-3">
            <div className="sub-card">
              <span className="form-label">{t.inspector.totalTokens}</span>
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>
                ~{assembled.totalEstimatedTokens}
              </strong>
            </div>
            <div className="sub-card">
              <span className="form-label">{t.inspector.systemTokens}</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>~{assembled.systemTokens}</strong>
            </div>
            <div className="sub-card">
              <span className="form-label">{t.inspector.loreTokens}</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>~{assembled.lorebookTokens}</strong>
            </div>
            <div className="sub-card">
              <span className="form-label">{t.inspector.historyTokens}</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>~{assembled.historyTokens}</strong>
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">{t.inspector.triggeredList}</span>
            {assembled.triggeredEntries.length === 0 ? (
              <div className="sub-card" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                {t.chat.noTriggeredEntries}
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {assembled.triggeredEntries.map((item) => (
                  <span key={item.entry.id} className="mono-badge">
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
                <div key={i} className="sub-card">
                  <div>
                    <span className="mono-badge">{m.role.toUpperCase()}</span>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: '0.8rem',
                      lineHeight: 1.6,
                      color: 'var(--text-secondary)',
                      fontFamily: 'inherit',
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
