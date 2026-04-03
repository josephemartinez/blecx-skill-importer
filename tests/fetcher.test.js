import { describe, it, expect } from 'vitest';
import { normalizeToRawUrl, parseGitHubUrl } from '../src/fetcher.js';

describe('parseGitHubUrl', () => {
  it('parses a repo URL into owner and repo', () => {
    const result = parseGitHubUrl('https://github.com/anthropics/claude-code');
    expect(result).toEqual({
      owner: 'anthropics',
      repo: 'claude-code',
      filePath: null,
      branch: null
    });
  });

  it('parses a blob URL with file path and branch', () => {
    const result = parseGitHubUrl('https://github.com/user/repo/blob/main/skills/pptx.md');
    expect(result).toEqual({
      owner: 'user',
      repo: 'repo',
      filePath: 'skills/pptx.md',
      branch: 'main'
    });
  });

  it('parses a raw.githubusercontent URL', () => {
    const result = parseGitHubUrl('https://raw.githubusercontent.com/user/repo/main/skills/pptx.md');
    expect(result).toEqual({
      owner: 'user',
      repo: 'repo',
      filePath: 'skills/pptx.md',
      branch: 'main'
    });
  });
});

describe('normalizeToRawUrl', () => {
  it('converts a blob URL to raw URL', () => {
    const url = normalizeToRawUrl('https://github.com/user/repo/blob/main/skills/pptx.md');
    expect(url).toBe('https://raw.githubusercontent.com/user/repo/main/skills/pptx.md');
  });

  it('keeps raw URL unchanged', () => {
    const url = normalizeToRawUrl('https://raw.githubusercontent.com/user/repo/main/README.md');
    expect(url).toBe('https://raw.githubusercontent.com/user/repo/main/README.md');
  });

  it('returns null for repo-only URL (needs file discovery)', () => {
    const url = normalizeToRawUrl('https://github.com/user/repo');
    expect(url).toBeNull();
  });
});
