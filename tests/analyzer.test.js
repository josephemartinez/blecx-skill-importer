import { describe, it, expect } from 'vitest';
import { analyzeSkill } from '../src/analyzer.js';

const sampleSkill = `---
name: pdf-creator
description: Create and manipulate PDF files
---

# PDF Creator

## Overview
Use this skill whenever the user wants to do anything with PDF files.

## When to Use
- User asks to create a PDF
- User wants to merge PDFs
- User mentions .pdf files

## Instructions
1. Always use pdf-lib for creation
2. Support merge, split, and watermark operations
3. Validate inputs before processing

## Examples
- "Create a PDF from this data" -> use pdf-lib
- "Merge these PDFs" -> combine using PDFDocument.create()
`;

describe('analyzeSkill', () => {
  it('extracts the skill name from frontmatter', () => {
    const result = analyzeSkill(sampleSkill);
    expect(result.name).toBe('pdf-creator');
  });

  it('extracts the description from frontmatter', () => {
    const result = analyzeSkill(sampleSkill);
    expect(result.description).toBe('Create and manipulate PDF files');
  });

  it('extracts triggers from "When to Use" section', () => {
    const result = analyzeSkill(sampleSkill);
    expect(result.triggers).toContain('User asks to create a PDF');
    expect(result.triggers).toContain('User wants to merge PDFs');
  });

  it('extracts instructions section content', () => {
    const result = analyzeSkill(sampleSkill);
    expect(result.instructions).toContain('Always use pdf-lib for creation');
  });

  it('extracts examples if present', () => {
    const result = analyzeSkill(sampleSkill);
    expect(result.examples).toContain('Create a PDF from this data');
  });

  it('falls back to heading for name when no frontmatter', () => {
    const noFrontmatter = `# My Cool Skill\n\n## Description\nDoes cool things.\n`;
    const result = analyzeSkill(noFrontmatter);
    expect(result.name).toBe('my-cool-skill');
  });

  it('handles markdown with no clear sections gracefully', () => {
    const minimal = `# Basic Tool\n\nJust a simple tool that does one thing.\n`;
    const result = analyzeSkill(minimal);
    expect(result.name).toBe('basic-tool');
    expect(result.description).toBe('Just a simple tool that does one thing.');
  });
});
