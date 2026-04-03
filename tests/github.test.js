import { describe, it, expect, vi } from 'vitest';
import { buildCommitMessage, buildFilePath } from '../src/github.js';

describe('buildCommitMessage', () => {
  it('generates a conventional commit message', () => {
    const msg = buildCommitMessage('pdf-creator', 'user/repo');
    expect(msg).toBe('feat: add skill pdf-creator from user/repo');
  });
});

describe('buildFilePath', () => {
  it('builds path with category as directory', () => {
    const path = buildFilePath('pdf-creator', 'global');
    expect(path).toBe('skills/global/pdf-creator.md');
  });

  it('builds path for project-specific category', () => {
    const path = buildFilePath('deploy-helper', 'sullair');
    expect(path).toBe('skills/sullair/deploy-helper.md');
  });
});
