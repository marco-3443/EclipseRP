import { dbService } from '../db/indexedDb';
import { FullBackupPayload } from '../types/models';

const ROLLING_SNAPSHOT_KEY = 'eclipserp_rolling_snapshot_v2';
const GIST_FILENAME = 'eclipserp-cloud-backup.json';

interface WritableFileHandleLike {
  name?: string;
  queryPermission?: (descriptor?: { mode?: 'read' | 'readwrite' }) => Promise<string>;
  requestPermission?: (descriptor?: { mode?: 'read' | 'readwrite' }) => Promise<string>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

interface WindowWithFilePicker extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<WritableFileHandleLike>;
}

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== 'undefined' && typeof (window as WindowWithFilePicker).showSaveFilePicker === 'function';
}

/**
 * Always writes a rolling JSON snapshot to localStorage (fallback for mobile/tablet browsers).
 */
export function writeLocalStorageSnapshot(payload: FullBackupPayload): boolean {
  try {
    localStorage.setItem(ROLLING_SNAPSHOT_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // Quota exceeded (e.g., very large base64 avatars); fail gracefully without throwing
    return false;
  }
}

export function getLocalStorageSnapshotMeta(): { savedAt: number } | null {
  try {
    const raw = localStorage.getItem(ROLLING_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { exportedAt?: number };
    return parsed.exportedAt ? { savedAt: parsed.exportedAt } : null;
  } catch {
    return null;
  }
}

/**
 * Prompts the user once via File System Access API to pick/create `eclipserp-autosave.json`,
 * persists the handle in IndexedDB, and immediately writes the current database snapshot.
 */
export async function linkAutoSaveFile(): Promise<{ fileName: string }> {
  const picker = (window as WindowWithFilePicker).showSaveFilePicker;
  if (!picker) {
    throw new Error('File System Access API is not supported in this browser.');
  }

  const handle = await picker({
    suggestedName: 'eclipserp-autosave.json',
    types: [
      {
        description: 'EclipseRP JSON Backup',
        accept: { 'application/json': ['.json'] },
      },
    ],
  });

  const fileName = handle.name || 'eclipserp-autosave.json';
  await dbService.saveAutoSaveHandle(handle, fileName);

  const payload = await dbService.exportAllData();
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(payload, null, 2));
  await writable.close();
  writeLocalStorageSnapshot(payload);

  return { fileName };
}

/**
 * Writes the current snapshot to localStorage AND to the linked local file (if authorized).
 */
export async function runAutoSaveMirror(): Promise<{
  status: 'saved' | 'needs_permission' | 'error';
  fileName?: string;
}> {
  const payload = await dbService.exportAllData();
  writeLocalStorageSnapshot(payload);

  const stored = await dbService.getAutoSaveHandle();
  if (!stored) {
    return { status: 'saved' };
  }

  const handle = stored.handle as WritableFileHandleLike;
  try {
    if (handle.queryPermission) {
      const perm = await handle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        return { status: 'needs_permission', fileName: stored.fileName };
      }
    }
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify(payload, null, 2));
    await writable.close();
    return { status: 'saved', fileName: stored.fileName };
  } catch {
    return { status: 'error', fileName: stored.fileName };
  }
}

/**
 * Re-requests write permission on a previously linked FileSystemFileHandle after a browser reload.
 */
export async function reauthorizeAutoSaveFile(): Promise<{
  granted: boolean;
  fileName?: string;
}> {
  const stored = await dbService.getAutoSaveHandle();
  if (!stored) return { granted: false };

  const handle = stored.handle as WritableFileHandleLike;
  if (handle.requestPermission) {
    const result = await handle.requestPermission({ mode: 'readwrite' });
    if (result !== 'granted') {
      return { granted: false, fileName: stored.fileName };
    }
  }

  const payload = await dbService.exportAllData();
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(payload, null, 2));
  await writable.close();
  writeLocalStorageSnapshot(payload);
  return { granted: true, fileName: stored.fileName };
}

/**
 * Creates or updates a PRIVATE GitHub Gist (`eclipserp-cloud-backup.json`) for cross-device sync.
 */
export async function pushToGithubGist(
  token: string,
  existingGistId?: string
): Promise<{ gistId: string; syncedAt: number }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('GitHub Personal Access Token (gist scope) is required.');
  }

  const payload = await dbService.exportAllData();
  // Strip PAT from cloud backup so secrets are not stored inside the gist file
  const sanitizedPayload: FullBackupPayload = {
    ...payload,
    settings: {
      ...payload.settings,
      gistSync: payload.settings.gistSync
        ? {
            ...payload.settings.gistSync,
            token: '',
          }
        : undefined,
    },
  };

  const headers = {
    Authorization: `Bearer ${cleanToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  const body = JSON.stringify({
    description: 'EclipseRP Private Cloud Backup (Auto-Sync)',
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify(sanitizedPayload, null, 2),
      },
    },
  });

  const cleanId = (existingGistId || '').trim();
  if (cleanId) {
    const patchRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(cleanId)}`, {
      method: 'PATCH',
      headers,
      body,
    });
    if (patchRes.ok) {
      const data = (await patchRes.json()) as { id: string };
      return { gistId: data.id, syncedAt: Date.now() };
    }
    if (patchRes.status !== 404) {
      const errText = await patchRes.text().catch(() => '');
      throw new Error(`GitHub Gist PATCH HTTP ${patchRes.status}: ${errText || patchRes.statusText}`);
    }
  }

  const postRes = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers,
    body,
  });

  if (!postRes.ok) {
    const errText = await postRes.text().catch(() => '');
    throw new Error(`GitHub Gist POST HTTP ${postRes.status}: ${errText || postRes.statusText}`);
  }

  const created = (await postRes.json()) as { id: string };
  return { gistId: created.id, syncedAt: Date.now() };
}

/**
 * Restores EclipseRP data from a private GitHub Gist (by Gist ID, or by auto-discovering
 * the user's private `eclipserp-cloud-backup.json` gist).
 */
export async function pullFromGithubGist(
  token: string,
  existingGistId?: string
): Promise<{ payload: FullBackupPayload; gistId: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('GitHub Personal Access Token (gist scope) is required.');
  }

  const headers = {
    Authorization: `Bearer ${cleanToken}`,
    Accept: 'application/vnd.github+json',
  };

  let targetId = (existingGistId || '').trim();

  if (!targetId) {
    const listRes = await fetch('https://api.github.com/gists?per_page=30', {
      method: 'GET',
      headers,
    });
    if (!listRes.ok) {
      throw new Error(`GitHub Gist list HTTP ${listRes.status}`);
    }
    const gists = (await listRes.json()) as Array<{
      id: string;
      files?: Record<string, unknown>;
    }>;
    const match = gists.find((g) => g.files && GIST_FILENAME in g.files);
    if (!match) {
      throw new Error(`No private Gist containing ${GIST_FILENAME} was found on this account.`);
    }
    targetId = match.id;
  }

  const getRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(targetId)}`, {
    method: 'GET',
    headers,
  });

  if (!getRes.ok) {
    const errText = await getRes.text().catch(() => '');
    throw new Error(`GitHub Gist GET HTTP ${getRes.status}: ${errText || getRes.statusText}`);
  }

  const gistData = (await getRes.json()) as {
    id: string;
    files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
  };

  const fileObj = gistData.files?.[GIST_FILENAME];
  if (!fileObj) {
    throw new Error(`Gist ${targetId} does not contain ${GIST_FILENAME}.`);
  }

  let rawContent = fileObj.content || '';
  if (fileObj.truncated && fileObj.raw_url) {
    const rawRes = await fetch(fileObj.raw_url);
    rawContent = await rawRes.text();
  }

  const payload = JSON.parse(rawContent) as FullBackupPayload;
  return { payload, gistId: gistData.id };
}
