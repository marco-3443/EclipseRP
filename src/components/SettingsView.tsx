import React, { useState } from 'react';
import {
  CloudDownload,
  CloudUpload,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Unlink,
  Upload,
} from 'lucide-react';
import { AI_HORDE_ANON_KEY, AI_HORDE_REGISTER_URL } from '../config/version';
import { DEFAULT_SETTINGS } from '../db/seedData';
import { TranslationStrings } from '../i18n/translations';
import { isFileSystemAccessSupported } from '../services/backupSync';
import {
  AppSettings,
  AutoSaveStatus,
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
  autoSaveStatus: AutoSaveStatus;
  linkedFileName: string | null;
  onLinkAutoSaveFile: () => Promise<void>;
  onReauthorizeAutoSave: () => Promise<void>;
  onUnlinkAutoSaveFile: () => Promise<void>;
  gistSyncing: boolean;
  onGistPushNow: () => Promise<void>;
  onGistPullNow: () => Promise<void>;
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
  autoSaveStatus,
  linkedFileName,
  onLinkAutoSaveFile,
  onReauthorizeAutoSave,
  onUnlinkAutoSaveFile,
  gistSyncing,
  onGistPushNow,
  onGistPullNow,
  t,
}) => {
  const [showKey, setShowKey] = useState(false);
  const [showGistToken, setShowGistToken] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const [gistNotice, setGistNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const fsSupported = isFileSystemAccessSupported();

  const gistCfg = settings.gistSync ?? { token: '', gistId: '', enabled: false };

  const updateGistConfig = (patch: Partial<NonNullable<AppSettings['gistSync']>>) => {
    onUpdateSettings({
      ...settings,
      gistSync: {
        ...gistCfg,
        ...patch,
      },
    });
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

  const toggleManualModel = (modelName: string) => {
    const exists = settings.selectedModels.includes(modelName);
    const next = exists
      ? settings.selectedModels.filter((m) => m !== modelName)
      : [...settings.selectedModels, modelName];
    onUpdateSettings({ ...settings, selectedModels: next });
  };

  return (
    <div className="studio-page">
      <div className="studio-container" style={{ maxWidth: 880 }}>
        <div className="studio-header">
          <div>
            <h2 className="studio-title">{t.settings.title}</h2>
          </div>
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
            <RotateCcw size={14} />
            <span>{t.settings.resetDefaults}</span>
          </button>
        </div>

        {/* Section 1: AI Horde Cloud API & Model Mode */}
        <div className="flat-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.94rem' }}>{t.settings.hordeSection}</strong>
              <span className="mono-badge">
                <span className={`status-dot ${hordeStatus}`} />
                {hordeStatus === 'connected'
                  ? `${hordeModels.length} ${t.horde.modelsOnline} · ${hordeTotalWorkers} ${t.horde.workersOnline}`
                  : hordeStatus === 'checking'
                    ? t.horde.checking
                    : t.horde.disconnected}
              </span>
            </div>
            <button className="btn btn-sm" onClick={onRefreshHorde}>
              <RefreshCw size={13} className={hordeStatus === 'checking' ? 'spin' : ''} />
              <span>{t.settings.refreshModels}</span>
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">{t.horde.apiKeyLabel}</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type={showKey ? 'text' : 'password'}
                className="form-input"
                style={{ flex: 1, minWidth: 220, fontFamily: 'var(--font-mono)' }}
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
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onUpdateSettings({ ...settings, hordeApiKey: AI_HORDE_ANON_KEY })}
              >
                {t.horde.resetAnonKey}
              </button>
            </div>
            <div className="form-hint">
              {t.horde.apiKeyHint}{' '}
              <a
                href={AI_HORDE_REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--text-primary)',
                  textDecoration: 'underline',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {t.horde.registerLinkText}
                <ExternalLink size={11} />
              </a>
            </div>
          </div>

          <div className="sub-card">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={settings.autoSelectModel}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, autoSelectModel: e.target.checked })
                }
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{t.horde.autoBestLabel}</div>
                <div className="form-hint">{t.horde.autoBestDesc}</div>
              </div>
            </label>
          </div>

          {!settings.autoSelectModel && (
            <div className="form-group">
              <label className="form-label">{t.horde.manualModelsLabel}</label>
              {hordeModels.length === 0 ? (
                <div className="sub-card form-hint">{t.horde.noModelsOnline}</div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                    gap: 8,
                    maxHeight: 240,
                    overflowY: 'auto',
                  }}
                >
                  {hordeModels.map((m) => {
                    const checked = settings.selectedModels.includes(m.name);
                    return (
                      <label
                        key={m.name}
                        className="sub-card checkbox-row"
                        style={{
                          padding: '8px 10px',
                          borderColor: checked ? 'var(--border-active)' : undefined,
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
                              fontSize: '0.78rem',
                              fontWeight: 500,
                              fontFamily: 'var(--font-mono)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            dir="ltr"
                            title={m.name}
                          >
                            {m.name}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {m.count} {t.horde.workersOnline} · ~{m.eta}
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

        {/* Section 2: Sampling Parameters */}
        <div className="flat-panel">
          <strong style={{ fontSize: '0.94rem' }}>{t.settings.samplingSection}</strong>
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">
                {t.settings.temperature}:{' '}
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {settings.sampling.temperature}
                </span>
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
                {t.settings.topP}:{' '}
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {settings.sampling.topP}
                </span>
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
                max="4096"
                className="form-input"
                dir="ltr"
                value={settings.sampling.maxContextLength}
                onChange={(e) =>
                  updateSampling('maxContextLength', parseInt(e.target.value || '2048', 10))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.maxLength}</label>
              <input
                type="number"
                step="32"
                min="64"
                max="450"
                className="form-input"
                dir="ltr"
                value={settings.sampling.maxLength}
                onChange={(e) => updateSampling('maxLength', parseInt(e.target.value || '300', 10))}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Lorebook Scanner & Default Language */}
        <div className="flat-panel">
          <strong style={{ fontSize: '0.94rem' }}>{t.settings.loreScannerSection}</strong>
          <div className="form-grid-3">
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

        {/* Section 4: Zero-Loss Local Auto-Save Mirror */}
        <div className="flat-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem' }}>{t.settings.autoSaveSection}</strong>
            {linkedFileName && (
              <span className="mono-badge">
                <HardDrive size={11} />
                {t.settings.linkedFileLabel}: {linkedFileName}
              </span>
            )}
          </div>
          <p className="form-hint" style={{ margin: 0 }}>
            {fsSupported ? t.settings.autoSaveDesc : t.settings.fsUnsupportedHint}
          </p>
          <div className="studio-actions">
            {fsSupported && (
              <button
                className="btn btn-primary"
                onClick={async () => {
                  try {
                    await onLinkAutoSaveFile();
                    setBackupNotice({ text: `${t.settings.autoSavedBadge}: eclipserp-autosave.json` });
                  } catch (err) {
                    if ((err as Error).name !== 'AbortError') {
                      setBackupNotice({ text: String(err), isError: true });
                    }
                  }
                }}
              >
                <HardDrive size={14} />
                <span>{t.settings.linkAutoSaveFile}</span>
              </button>
            )}
            {linkedFileName && autoSaveStatus === 'needs_permission' && (
              <button className="btn" onClick={onReauthorizeAutoSave}>
                <RefreshCw size={14} />
                <span>{t.settings.reauthorizeFile}</span>
              </button>
            )}
            {linkedFileName && (
              <button className="btn btn-danger" onClick={onUnlinkAutoSaveFile}>
                <Unlink size={14} />
                <span>{t.settings.unlinkFile}</span>
              </button>
            )}
            <button className="btn" onClick={onExportBackup}>
              <Download size={14} />
              <span>{t.settings.quickExport}</span>
            </button>
          </div>
        </div>

        {/* Section 5: Private GitHub Gist Cloud Sync (PC <-> Tablet) */}
        <div className="flat-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.94rem' }}>{t.settings.gistSection}</strong>
            {gistCfg.lastSyncedAt && (
              <span className="mono-badge">
                {t.settings.gistLastSynced}: {new Date(gistCfg.lastSyncedAt).toLocaleTimeString()}
              </span>
            )}
          </div>
          <p className="form-hint" style={{ margin: 0 }}>
            {t.settings.gistDesc}
          </p>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">{t.settings.gistTokenLabel}</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type={showGistToken ? 'text' : 'password'}
                  className="form-input"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  dir="ltr"
                  placeholder="ghp_..."
                  value={gistCfg.token}
                  onChange={(e) => updateGistConfig({ token: e.target.value })}
                />
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowGistToken((v) => !v)}
                >
                  {showGistToken ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t.settings.gistIdLabel}</label>
              <input
                className="form-input"
                style={{ fontFamily: 'var(--font-mono)' }}
                dir="ltr"
                placeholder={t.settings.gistIdPlaceholder}
                value={gistCfg.gistId}
                onChange={(e) => updateGistConfig({ gistId: e.target.value })}
              />
            </div>
          </div>

          <div className="sub-card">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={gistCfg.enabled}
                onChange={(e) => updateGistConfig({ enabled: e.target.checked })}
              />
              <span style={{ fontSize: '0.84rem', fontWeight: 500 }}>{t.settings.gistEnableAuto}</span>
            </label>
          </div>

          <div className="studio-actions">
            <button
              className="btn btn-primary"
              disabled={gistSyncing || !gistCfg.token.trim()}
              onClick={async () => {
                setGistNotice(null);
                try {
                  await onGistPushNow();
                  setGistNotice({ text: t.settings.gistSyncSuccess });
                } catch (err) {
                  setGistNotice({
                    text: err instanceof Error ? err.message : String(err),
                    isError: true,
                  });
                }
              }}
            >
              <CloudUpload size={14} />
              <span>{t.settings.gistSyncNow}</span>
            </button>
            <button
              className="btn"
              disabled={gistSyncing || !gistCfg.token.trim()}
              onClick={async () => {
                setGistNotice(null);
                try {
                  await onGistPullNow();
                  setGistNotice({ text: t.settings.gistRestoreSuccess });
                } catch (err) {
                  setGistNotice({
                    text: err instanceof Error ? err.message : String(err),
                    isError: true,
                  });
                }
              }}
            >
              <CloudDownload size={14} />
              <span>{t.settings.gistRestoreCloud}</span>
            </button>
          </div>

          {gistNotice && (
            <div className={`notice-bar ${gistNotice.isError ? 'error' : 'success'}`}>
              {gistNotice.text}
            </div>
          )}
        </div>

        {/* Section 6: Full Data Backup & Preset Restore */}
        <div className="flat-panel">
          <strong style={{ fontSize: '0.94rem' }}>{t.settings.backupSection}</strong>
          <div className="studio-actions">
            <button className="btn" onClick={onExportBackup}>
              <Download size={14} />
              <span>{t.settings.exportAll}</span>
            </button>
            <label className="btn">
              <Upload size={14} />
              <span>{t.settings.importAll}</span>
              <input type="file" accept=".json" hidden onChange={handleImport} />
            </label>
            <button
              className="btn"
              onClick={async () => {
                await onRestorePresetLibrary();
                setBackupNotice({ text: t.library.restoreSuccess });
              }}
            >
              <RotateCcw size={14} />
              <span>{t.library.restorePresets}</span>
            </button>
          </div>
          {backupNotice && (
            <div className={`notice-bar ${backupNotice.isError ? 'error' : 'success'}`}>
              {backupNotice.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
