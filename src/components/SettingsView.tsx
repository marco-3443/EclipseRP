import React, { useState } from 'react';
import {
  Cloud,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { AI_HORDE_ANON_KEY, AI_HORDE_REGISTER_URL } from '../config/version';
import { DEFAULT_SETTINGS } from '../db/seedData';
import { TranslationStrings } from '../i18n/translations';
import {
  AppSettings,
  HordeConnectionStatus,
  HordeModelInfo,
  ResponseLanguageMode,
} from '../types/models';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  hordeStatus: HordeConnectionStatus;
  hordeModels: HordeModelInfo[];
  hordeTotalWorkers: number;
  onRefreshHorde: () => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
  onRestorePresetLibrary: () => Promise<void>;
  t: TranslationStrings;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  hordeStatus,
  hordeModels,
  hordeTotalWorkers,
  onRefreshHorde,
  onExportBackup,
  onImportBackup,
  onRestorePresetLibrary,
  t,
}) => {
  const [showKey, setShowKey] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ text: string; isError?: boolean } | null>(null);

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

  const toggleManualModel = (modelName: string) => {
    const exists = settings.selectedModels.includes(modelName);
    const next = exists
      ? settings.selectedModels.filter((m) => m !== modelName)
      : [...settings.selectedModels, modelName];
    onUpdateSettings({ ...settings, selectedModels: next });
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
        {/* AI Horde Cloud API & Model Selection */}
        <div className="editor-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cloud size={18} color="var(--accent-cyan)" />
              <strong>{t.settings.hordeSection}</strong>
              <span className="tag-badge">
                {hordeStatus === 'connected'
                  ? `${hordeModels.length} ${t.horde.modelsOnline} • ${hordeTotalWorkers} ${t.horde.workersOnline}`
                  : hordeStatus === 'checking'
                    ? t.horde.checking
                    : t.horde.disconnected}
              </span>
            </div>
            <button className="btn btn-cyan" onClick={onRefreshHorde}>
              <RefreshCw size={15} />
              {t.settings.refreshModels}
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">{t.horde.apiKeyLabel}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type={showKey ? 'text' : 'password'}
                className="form-input"
                style={{ flex: 1, minWidth: 220 }}
                dir="ltr"
                value={settings.hordeApiKey}
                onChange={(e) => onUpdateSettings({ ...settings, hordeApiKey: e.target.value })}
              />
              <button
                type="button"
                className="btn"
                onClick={() => setShowKey((v) => !v)}
                aria-label="Toggle API key visibility"
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onUpdateSettings({ ...settings, hordeApiKey: AI_HORDE_ANON_KEY })}
              >
                {t.horde.resetAnonKey}
              </button>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {t.horde.apiKeyHint}{' '}
              <a
                href={AI_HORDE_REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {t.horde.registerLinkText}
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="drawer-card">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={settings.autoSelectModel}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, autoSelectModel: e.target.checked })
                }
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t.horde.autoBestLabel}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {t.horde.autoBestDesc}
                </div>
              </div>
            </label>
          </div>

          {!settings.autoSelectModel && (
            <div className="form-group">
              <label className="form-label">{t.horde.manualModelsLabel}</label>
              {hordeModels.length === 0 ? (
                <div className="drawer-card" style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  {t.horde.noModelsOnline}
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: 8,
                    maxHeight: 240,
                    overflowY: 'auto',
                    padding: 4,
                  }}
                >
                  {hordeModels.map((m) => {
                    const checked = settings.selectedModels.includes(m.name);
                    return (
                      <label
                        key={m.name}
                        className="drawer-card checkbox-row"
                        style={{
                          padding: '8px 10px',
                          borderColor: checked ? 'var(--accent-violet)' : undefined,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleManualModel(m.name)}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            dir="ltr"
                            title={m.name}
                          >
                            {m.name}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {m.count} {t.horde.workersOnline} • ETA ~{m.eta}
                            {t.horde.secondsUnit}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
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
              <label className="form-label">{t.settings.repPen}</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                dir="ltr"
                value={settings.sampling.repPen}
                onChange={(e) => updateSampling('repPen', parseFloat(e.target.value || '1.12'))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.maxContextLength}</label>
              <input
                type="number"
                step="256"
                min="1024"
                max="16384"
                className="form-input"
                dir="ltr"
                value={settings.sampling.maxContextLength}
                onChange={(e) =>
                  updateSampling('maxContextLength', parseInt(e.target.value || '4096', 10))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.maxLength}</label>
              <input
                type="number"
                step="32"
                min="64"
                max="1024"
                className="form-input"
                dir="ltr"
                value={settings.sampling.maxLength}
                onChange={(e) => updateSampling('maxLength', parseInt(e.target.value || '450', 10))}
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
