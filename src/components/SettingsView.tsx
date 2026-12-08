import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { PREFERRED_MODEL_ID } from '../config/version';
import { DEFAULT_SETTINGS } from '../db/seedData';
import { TranslationStrings } from '../i18n/translations';
import {
  AppSettings,
  OllamaConnectionStatus,
  OllamaModelInfo,
  ResponseLanguageMode,
} from '../types/models';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  ollamaStatus: OllamaConnectionStatus;
  ollamaModels: OllamaModelInfo[];
  usedPreferred: boolean;
  usedFallback: boolean;
  onRefreshOllama: () => Promise<void>;
  onOpenCorsModal: () => void;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
  onRestorePresetLibrary: () => Promise<void>;
  t: TranslationStrings;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  ollamaStatus,
  ollamaModels,
  usedPreferred,
  usedFallback,
  onRefreshOllama,
  onOpenCorsModal,
  onExportBackup,
  onImportBackup,
  onRestorePresetLibrary,
  t,
}) => {
  const [copiedPull, setCopiedPull] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  const pullCmd = `ollama run ${PREFERRED_MODEL_ID}`;

  const copyPullCmd = () => {
    navigator.clipboard.writeText(pullCmd);
    setCopiedPull(true);
    setTimeout(() => setCopiedPull(false), 1800);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportBackup(file);
      setBackupNotice({ text: t.settings.importSuccess });
    } catch {
      setBackupNotice({ text: t.settings.importError, isError: true });
    }
    e.target.value = '';
  };

  const updateSampling = (key: keyof AppSettings['sampling'], value: number) => {
    onUpdateSettings({
      ...settings,
      sampling: {
        ...settings.sampling,
        [key]: value,
      },
    });
  };

  return (
    <div className="studio-page">
      <div className="studio-header">
        <h2 className="studio-title">{t.settings.title}</h2>
        <button
          className="btn"
          onClick={() =>
            onUpdateSettings({
              ...DEFAULT_SETTINGS,
              uiLanguage: settings.uiLanguage,
              activePersonaId: settings.activePersonaId,
            })
          }
        >
          <RotateCcw size={15} />
          {t.settings.resetDefaults}
        </button>
      </div>

      <div style={{ display: 'grid', gap: 20, maxWidth: 920 }}>
        {/* Ollama Connection */}
        <div className="editor-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <strong>{t.settings.ollamaSection}</strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-cyan" onClick={onRefreshOllama}>
                <RefreshCw size={15} />
                {t.settings.refreshModels}
              </button>
              <button className="btn" onClick={onOpenCorsModal}>
                <ShieldAlert size={15} />
                {t.ollama.diagnosticsBtn}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">{t.settings.ollamaUrl}</label>
              <input
                className="form-input"
                dir="ltr"
                value={settings.ollamaUrl}
                onChange={(e) => onUpdateSettings({ ...settings, ollamaUrl: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.modelSelect}</label>
              <select
                className="form-select"
                dir="ltr"
                value={settings.selectedModel}
                onChange={(e) => onUpdateSettings({ ...settings, selectedModel: e.target.value })}
              >
                {ollamaModels.length === 0 ? (
                  <option value={settings.selectedModel}>{settings.selectedModel}</option>
                ) : (
                  ollamaModels.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {ollamaStatus === 'connected' && (
            <div style={{ fontSize: '0.84rem', color: usedPreferred ? 'var(--status-ok)' : 'var(--accent-cyan)' }}>
              {usedPreferred
                ? `✓ ${t.ollama.preferredFound}`
                : usedFallback
                  ? `⚡ ${t.ollama.preferredMissing}`
                  : ollamaModels.length === 0
                    ? t.ollama.noModels
                    : null}
            </div>
          )}

          {!usedPreferred && (
            <div className="drawer-card">
              <div className="drawer-label">
                <span>{t.ollama.pullCmdLabel}</span>
                <button className="icon-btn" onClick={copyPullCmd}>
                  {copiedPull ? <Check size={14} /> : <Copy size={14} />}
                  {copiedPull ? t.ollama.copied : t.ollama.copyCmd}
                </button>
              </div>
              <pre className="code-block" style={{ margin: 0 }}>
                {pullCmd}
              </pre>
            </div>
          )}
        </div>

        {/* Sampling Parameters */}
        <div className="editor-panel">
          <strong>{t.settings.samplingSection}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">
                {t.settings.temperature}: <strong>{settings.sampling.temperature}</strong>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={settings.sampling.temperature}
                onChange={(e) => updateSampling('temperature', parseFloat(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                {t.settings.topP}: <strong>{settings.sampling.topP}</strong>
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={settings.sampling.topP}
                onChange={(e) => updateSampling('topP', parseFloat(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.topK}</label>
              <input
                type="number"
                className="form-input"
                dir="ltr"
                value={settings.sampling.topK}
                onChange={(e) => updateSampling('topK', parseInt(e.target.value || '40', 10))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.repeatPenalty}</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                dir="ltr"
                value={settings.sampling.repeatPenalty}
                onChange={(e) => updateSampling('repeatPenalty', parseFloat(e.target.value || '1.12'))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.numCtx}</label>
              <input
                type="number"
                step="512"
                className="form-input"
                dir="ltr"
                value={settings.sampling.numCtx}
                onChange={(e) => updateSampling('numCtx', parseInt(e.target.value || '8192', 10))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.numPredict}</label>
              <input
                type="number"
                step="64"
                className="form-input"
                dir="ltr"
                value={settings.sampling.numPredict}
                onChange={(e) => updateSampling('numPredict', parseInt(e.target.value || '1024', 10))}
              />
            </div>
          </div>
        </div>

        {/* Lorebook Scanner & Default Language */}
        <div className="editor-panel">
          <strong>{t.settings.loreScannerSection}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">{t.settings.defaultResponseLang}</label>
              <select
                className="form-select"
                value={settings.responseLanguage}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    responseLanguage: e.target.value as ResponseLanguageMode,
                  })
                }
              >
                <option value="fusha">{t.responseModes.fusha}</option>
                <option value="english">{t.responseModes.english}</option>
                <option value="match">{t.responseModes.match}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.scanDepth}</label>
              <input
                type="number"
                min={1}
                max={30}
                className="form-input"
                dir="ltr"
                value={settings.scanDepth}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, scanDepth: parseInt(e.target.value || '6', 10) })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.tokenBudget}</label>
              <input
                type="number"
                step={256}
                min={256}
                className="form-input"
                dir="ltr"
                value={settings.lorebookTokenBudget}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    lorebookTokenBudget: parseInt(e.target.value || '2048', 10),
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* Full Data Backup */}
        <div className="editor-panel">
          <strong>{t.settings.backupSection}</strong>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onExportBackup}>
              <Download size={15} />
              {t.settings.exportAll}
            </button>
            <label className="btn">
              <Upload size={15} />
              {t.settings.importAll}
              <input type="file" accept=".json" hidden onChange={handleImport} />
            </label>
            <button
              className="btn btn-cyan"
              onClick={async () => {
                await onRestorePresetLibrary();
                setBackupNotice({ text: t.library.restoreSuccess });
              }}
            >
              <RotateCcw size={15} />
              {t.library.restorePresets}
            </button>
          </div>
          {backupNotice && (
            <div
              style={{
                fontSize: '0.86rem',
                fontWeight: 600,
                color: backupNotice.isError ? 'var(--status-err)' : 'var(--status-ok)',
              }}
            >
              {backupNotice.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
