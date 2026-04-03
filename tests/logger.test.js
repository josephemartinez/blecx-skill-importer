import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { logImport, readLog } from '../src/logger.js';
import { writeFile, unlink } from 'fs/promises';

const TEST_LOG_PATH = 'test-import-log.json';

describe('logger', () => {
  beforeEach(async () => {
    try { await unlink(TEST_LOG_PATH); } catch {}
  });

  afterEach(async () => {
    try { await unlink(TEST_LOG_PATH); } catch {}
  });

  it('creates a log file with the first entry', async () => {
    await logImport({
      name: 'pdf-creator',
      source: 'https://github.com/user/repo',
      destination: 'skills/global/pdf-creator.md',
      date: '2026-04-03T12:00:00Z'
    }, TEST_LOG_PATH);

    const log = await readLog(TEST_LOG_PATH);
    expect(log).toHaveLength(1);
    expect(log[0].name).toBe('pdf-creator');
  });

  it('appends to an existing log file', async () => {
    await writeFile(TEST_LOG_PATH, JSON.stringify([{ name: 'existing' }]));

    await logImport({
      name: 'new-skill',
      source: 'https://github.com/user/repo2',
      destination: 'skills/blecx/new-skill.md',
      date: '2026-04-03T13:00:00Z'
    }, TEST_LOG_PATH);

    const log = await readLog(TEST_LOG_PATH);
    expect(log).toHaveLength(2);
    expect(log[1].name).toBe('new-skill');
  });

  it('returns empty array when log file does not exist', async () => {
    const log = await readLog('nonexistent.json');
    expect(log).toEqual([]);
  });
});
