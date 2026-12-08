import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

const TEMP_ROOT = path.resolve(os.tmpdir(), 'klipkeep-media-tmp');
const MAX_TEMP_AGE_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Ensures the isolated temp directory exists and verifies path confinement.
 */
export async function ensureTempDirectory(): Promise<string> {
  await fs.mkdir(TEMP_ROOT, { recursive: true, mode: 0o700 });
  return TEMP_ROOT;
}

/**
 * Resolves a filename strictly inside TEMP_ROOT, blocking path traversal attempts.
 */
export function resolveConfinedTempPath(filename: string): string {
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '');
  if (!sanitized || sanitized.includes('..')) {
    throw new Error('Invalid temporary filename');
  }
  const resolved = path.resolve(TEMP_ROOT, sanitized);
  if (!resolved.startsWith(TEMP_ROOT + path.sep)) {
    throw new Error('Path traversal rejected');
  }
  return resolved;
}

/**
 * Allocates a unique temporary file path, executes callback, and always cleans up afterwards.
 */
export async function withTempFile<T>(
  extension: string,
  task: (filePath: string) => Promise<T>
): Promise<T> {
  await ensureTempDirectory();
  const safeExt = extension.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'tmp';
  const randomName = `${crypto.randomBytes(16).toString('hex')}.${safeExt}`;
  const targetPath = resolveConfinedTempPath(randomName);

  try {
    return await task(targetPath);
  } finally {
    await fs.unlink(targetPath).catch(() => undefined);
  }
}

/**
 * Sweeps expired temporary files older than MAX_TEMP_AGE_MS.
 */
export async function sweepExpiredTempFiles(): Promise<void> {
  try {
    const entries = await fs.readdir(TEMP_ROOT);
    const now = Date.now();
    await Promise.all(
      entries.map(async (entry) => {
        try {
          const fullPath = resolveConfinedTempPath(entry);
          const stats = await fs.stat(fullPath);
          if (now - stats.mtimeMs > MAX_TEMP_AGE_MS) {
            await fs.unlink(fullPath).catch(() => undefined);
          }
        } catch {
          // Ignore already deleted or invalid entries
        }
      })
    );
  } catch {
    // Temp directory does not exist yet
  }
}

/**
 * Starts a periodic background cleanup job for temporary processing files.
 */
export function startTempCleanupSchedule(): void {
  const timer = setInterval(() => {
    void sweepExpiredTempFiles();
  }, 5 * 60 * 1000);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}
