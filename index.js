#!/usr/bin/env node

import 'dotenv/config';
import chalk from 'chalk';
import { input } from '@inquirer/prompts';
import {
  parseGitHubUrl,
  normalizeToRawUrl,
  fetchSkillContent,
  discoverSkillFile,
  listSkillFiles
} from './src/fetcher.js';
import { analyzeSkill } from './src/analyzer.js';
import {
  askAdaptationQuestions,
  confirmPreview,
  editField,
  selectSkillFile,
  handleExistingFile
} from './src/questioner.js';
import { generateSkillFile } from './src/generator.js';
import {
  publishSkill,
  buildFilePath,
  checkFileExists
} from './src/github.js';
import { logImport } from './src/logger.js';
import { Octokit } from '@octokit/rest';

const { GITHUB_TOKEN, SKILLS_REPO_OWNER, SKILLS_REPO_NAME, SKILLS_DEFAULT_BRANCH } = process.env;

async function validateEnv() {
  const required = ['GITHUB_TOKEN', 'SKILLS_REPO_OWNER', 'SKILLS_REPO_NAME'];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length > 0) {
    console.error(chalk.red(`Faltan variables de entorno: ${missing.join(', ')}`));
    console.error(chalk.gray('Crea un archivo .env basado en .env.example'));
    process.exit(1);
  }
}

async function main() {
  console.log(chalk.bold.cyan('\n  Blecx Skill Importer\n'));

  await validateEnv();

  // Step 1: Get URL
  let url = process.argv[2];
  if (!url) {
    url = await input({
      message: 'URL del repo o archivo de la skill:',
      validate: v => v.startsWith('https://github.com') || v.startsWith('https://raw.githubusercontent.com')
        ? true
        : 'Ingresa una URL de GitHub valida'
    });
  }

  // Step 2: Fetch content
  console.log(chalk.gray('\nFetching skill...'));
  const parsed = parseGitHubUrl(url);
  let rawContent;

  if (parsed.filePath) {
    // Direct file URL
    rawContent = await fetchSkillContent(url);
  } else {
    // Repo-level URL: discover skill files
    const skillFiles = await listSkillFiles(parsed.owner, parsed.repo, GITHUB_TOKEN);

    if (skillFiles.length > 1) {
      const selected = await selectSkillFile(skillFiles);
      const rawUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/HEAD/${selected}`;
      const response = await fetch(rawUrl);
      rawContent = await response.text();
    } else {
      const file = skillFiles.length === 1
        ? skillFiles[0]
        : await discoverSkillFile(parsed.owner, parsed.repo, GITHUB_TOKEN);

      const rawUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/HEAD/${file}`;
      const response = await fetch(rawUrl);
      rawContent = await response.text();
    }
  }

  console.log(chalk.green('Skill descargada correctamente.'));

  // Step 3: Analyze
  const analyzed = analyzeSkill(rawContent);
  console.log(chalk.gray(`Nombre: ${analyzed.displayName}`));
  console.log(chalk.gray(`Triggers: ${analyzed.triggers.length} detectados`));

  // Step 4: Q&A
  const answers = await askAdaptationQuestions(analyzed);

  // Step 5: Generate
  const sourceRepo = `${parsed.owner}/${parsed.repo}`;
  let generatedContent = generateSkillFile({
    name: answers.fileName,
    displayName: analyzed.displayName,
    description: analyzed.description,
    category: answers.category,
    scope: answers.scope,
    sourceUrl: url,
    triggers: answers.triggers,
    instructions: analyzed.instructions || analyzed.body,
    personalNotes: answers.personalNotes,
    addedDate: new Date().toISOString().split('T')[0]
  });

  // Step 6: Preview and confirm
  const branch = SKILLS_DEFAULT_BRANCH || 'main';
  let filePath = buildFilePath(answers.fileName, answers.category);

  // Check if file exists
  const octokit = new Octokit({ auth: GITHUB_TOKEN });
  const existingSha = await checkFileExists(
    octokit, SKILLS_REPO_OWNER, SKILLS_REPO_NAME, filePath, branch
  );

  if (existingSha) {
    const decision = await handleExistingFile(filePath);
    if (decision.action === 'cancel') {
      console.log(chalk.yellow('Importacion cancelada.'));
      return;
    }
    if (decision.action === 'rename') {
      filePath = buildFilePath(decision.newName, answers.category);
    }
  }

  let action;
  do {
    action = await confirmPreview(generatedContent, filePath);

    if (action === 'edit') {
      const { field, value } = await editField();
      const editMap = {
        name: 'fileName',
        description: 'description',
        triggers: 'triggers',
        instructions: 'instructions',
        personalNotes: 'personalNotes',
        category: 'category',
        scope: 'scope'
      };

      const params = {
        name: answers.fileName,
        displayName: analyzed.displayName,
        description: analyzed.description,
        category: answers.category,
        scope: answers.scope,
        sourceUrl: url,
        triggers: answers.triggers,
        instructions: analyzed.instructions || analyzed.body,
        personalNotes: answers.personalNotes,
        addedDate: new Date().toISOString().split('T')[0]
      };

      if (field === 'triggers') {
        params.triggers = value.split('\n').filter(l => l.trim());
      } else {
        params[editMap[field] || field] = value;
      }

      if (field === 'name') {
        filePath = buildFilePath(value, params.category);
      }
      if (field === 'category') {
        filePath = buildFilePath(params.name, value);
      }

      generatedContent = generateSkillFile(params);
    }
  } while (action === 'edit');

  if (action === 'cancel') {
    console.log(chalk.yellow('Importacion cancelada.'));
    return;
  }

  // Step 7: Commit
  console.log(chalk.gray('\nComiteando al repo...'));

  try {
    const result = await publishSkill({
      token: GITHUB_TOKEN,
      owner: SKILLS_REPO_OWNER,
      repo: SKILLS_REPO_NAME,
      branch,
      skillName: answers.fileName,
      category: answers.category,
      content: generatedContent,
      sourceRepo
    });

    // Log the import
    await logImport({
      name: answers.fileName,
      source: url,
      destination: result.filePath,
      date: new Date().toISOString()
    });

    console.log(chalk.green.bold('\nSkill importada exitosamente!'));
    console.log(chalk.white(`Archivo: ${result.filePath}`));
    console.log(chalk.blue(`URL: ${result.url}`));

    if (result.updated) {
      console.log(chalk.yellow('(archivo actualizado, ya existia)'));
    }
  } catch (err) {
    console.error(chalk.red(`\nError al commitear: ${err.message}`));
    process.exit(1);
  }
}

main().catch(err => {
  console.error(chalk.red(`Error: ${err.message}`));
  process.exit(1);
});
