import { readFile, writeFile } from 'fs/promises';

const DEFAULT_LOG_PATH = 'import-log.json';

/**
 * Read the import log. Returns empty array if file doesn't exist.
 */
export async function readLog(logPath = DEFAULT_LOG_PATH) {
  try {
    const data = await readFile(logPath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

/**
 * Append an import entry to the log.
 */
export async function logImport(entry, logPath = DEFAULT_LOG_PATH) {
  const log = await readLog(logPath);
  log.push(entry);
  await writeFile(logPath, JSON.stringify(log, null, 2), 'utf-8');
}
