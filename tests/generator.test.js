import { describe, it, expect } from 'vitest';
import { generateSkillFile } from '../src/generator.js';

describe('generateSkillFile', () => {
  const baseInput = {
    name: 'pdf-creator',
    displayName: 'PDF Creator',
    description: 'Create and manipulate PDF files',
    category: 'global',
    scope: 'global',
    sourceUrl: 'https://github.com/user/repo/blob/main/skills/pdf.md',
    triggers: ['User asks to create a PDF', 'User mentions .pdf files'],
    instructions: '1. Use pdf-lib\n2. Validate inputs',
    personalNotes: 'Prefer A4 format for my projects',
    addedDate: '2026-04-03'
  };

  it('generates valid frontmatter with all fields', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('name: pdf-creator');
    expect(result).toContain('category: global');
    expect(result).toContain('scope: global');
    expect(result).toContain('source: https://github.com/user/repo/blob/main/skills/pdf.md');
    expect(result).toContain('added: 2026-04-03');
  });

  it('includes the display name as H1 heading', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('# PDF Creator');
  });

  it('includes triggers as bullet list', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('- User asks to create a PDF');
    expect(result).toContain('- User mentions .pdf files');
  });

  it('includes instructions section', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('## Instrucciones');
    expect(result).toContain('1. Use pdf-lib');
  });

  it('includes personal notes when provided', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('## Notas personales');
    expect(result).toContain('Prefer A4 format for my projects');
  });

  it('omits personal notes section when empty', () => {
    const input = { ...baseInput, personalNotes: '' };
    const result = generateSkillFile(input);
    expect(result).not.toContain('## Notas personales');
  });

  it('includes source URL at the end', () => {
    const result = generateSkillFile(baseInput);
    expect(result).toContain('## Fuente original');
    expect(result).toContain('https://github.com/user/repo/blob/main/skills/pdf.md');
  });
});
