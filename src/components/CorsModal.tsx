import React, { useState } from 'react';
import { Check, Copy, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { PREFERRED_MODEL_ID } from '../config/version';
import { TranslationStrings } from '../i18n/translations';
import { OllamaConnectionStatus } from '../types/models';

interface CorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: OllamaConnectionStatus;
  ollamaUrl: string;
  errorMessage?: string;
  onRecheck: () => void;
  t: TranslationStrings;
}

export const CorsModal: React.FC<CorsModalProps> = ({
  isOpen,
  onClose,
  status,
  ollamaUrl,
  errorMessage,
  onRecheck,
  t,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://localhost';
  const winCmd = `$env:OLLAMA_ORIGINS="*"; ollama serve`;
  const unixCmd = `OLLAMA_ORIGINS="*" ollama serve`;
  const pullCmd = `ollama run ${PREFERRED_MODEL_ID}`;

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={20} color="#00e5ff" />
            <strong>{t.ollama.modalTitle}</strong>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {t.ollama.modalDesc}
          </p>

          <div className="drawer-card">
            <div className="drawer-label">
              <span>{t.ollama.currentOrigin}</span>
              <code style={{ color: 'var(--accent-cyan)', direction: 'ltr' }}>{origin}</code>
            </div>
            <div className="drawer-label">
              <span>{t.ollama.targetEndpoint}</span>
              <code style={{ color: 'var(--accent-cyan)', direction: 'ltr' }}>{ollamaUrl}</code>
            </div>
            <div className="drawer-label">
              <span>Status</span>
              <span className="tag-badge">{status}</span>
            </div>
            {errorMessage && (
              <div style={{ fontSize: '0.8rem', color: '#fca5a5', direction: 'ltr' }}>
                {errorMessage}
              </div>
            )}
          </div>

          <div className="form-group">
            <div className="drawer-label">
              <span>{t.ollama.windowsCmd}</span>
              <button className="icon-btn" onClick={() => handleCopy('win', winCmd)}>
                {copiedId === 'win' ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === 'win' ? t.ollama.copied : t.ollama.copyCmd}
              </button>
            </div>
            <pre className="code-block">{winCmd}</pre>
          </div>

          <div className="form-group">
            <div className="drawer-label">
              <span>{t.ollama.unixCmd}</span>
              <button className="icon-btn" onClick={() => handleCopy('unix', unixCmd)}>
                {copiedId === 'unix' ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === 'unix' ? t.ollama.copied : t.ollama.copyCmd}
              </button>
            </div>
            <pre className="code-block">{unixCmd}</pre>
          </div>

          <div className="form-group">
            <div className="drawer-label">
              <span>{t.ollama.pullCmdLabel}</span>
              <button className="icon-btn" onClick={() => handleCopy('pull', pullCmd)}>
                {copiedId === 'pull' ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === 'pull' ? t.ollama.copied : t.ollama.copyCmd}
              </button>
            </div>
            <pre className="code-block">{pullCmd}</pre>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button className="btn btn-cyan" onClick={onRecheck}>
              <RefreshCw size={15} />
              {t.ollama.recheck}
            </button>
            <button className="btn" onClick={onClose}>
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
