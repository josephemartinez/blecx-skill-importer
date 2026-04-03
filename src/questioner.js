import { select, input, confirm, editor } from '@inquirer/prompts';
import chalk from 'chalk';

/**
 * Run the interactive Q&A flow for skill adaptation.
 * Takes analyzed skill data and returns user adaptation choices.
 */
export async function askAdaptationQuestions(analyzed, existingCategories = []) {
  console.log(chalk.cyan('\n--- Adaptacion de la Skill ---\n'));
  console.log(chalk.white(`Skill detectada: ${chalk.bold(analyzed.displayName)}`));
  console.log(chalk.gray(analyzed.description));
  console.log('');

  // 1. Category
  const defaultCategories = ['global', 'sullair', 'bois', 'blecx', 'mindset'];
  const allCategories = [...new Set([...defaultCategories, ...existingCategories])];

  const category = await select({
    message: 'Categoria destino:',
    choices: [
      ...allCategories.map(c => ({ name: c, value: c })),
      { name: '+ Nueva categoria', value: '__new__' }
    ]
  });

  let finalCategory = category;
  if (category === '__new__') {
    finalCategory = await input({
      message: 'Nombre de la nueva categoria:',
      validate: v => v.trim().length > 0 || 'El nombre no puede estar vacio'
    });
  }

  // 2. File name
  const suggestedName = analyzed.name;
  const fileName = await input({
    message: 'Nombre del archivo (sin .md):',
    default: suggestedName,
    validate: v => /^[a-z0-9-]+$/.test(v.trim()) || 'Solo letras minusculas, numeros y guiones'
  });

  // 3. Triggers adaptation
  let finalTriggers = analyzed.triggers;
  if (analyzed.triggers.length > 0) {
    console.log(chalk.yellow('\nTriggers originales:'));
    for (const t of analyzed.triggers) {
      console.log(chalk.gray(`  - ${t}`));
    }

    const adaptTriggers = await confirm({
      message: 'Queres adaptar los triggers?',
      default: false
    });

    if (adaptTriggers) {
      const triggerInput = await editor({
        message: 'Edita los triggers (uno por linea):',
        default: analyzed.triggers.join('\n')
      });
      finalTriggers = triggerInput.split('\n').filter(l => l.trim());
    }
  }

  // 4. Additional context
  const extraContext = await input({
    message: 'Contexto adicional o instrucciones propias (Enter para omitir):',
    default: ''
  });

  // 5. Scope
  const scope = await select({
    message: 'Alcance de la skill:',
    choices: [
      { name: 'Global (todos los proyectos)', value: 'global' },
      { name: 'Solo proyectos especificos', value: 'project-only' }
    ]
  });

  return {
    category: finalCategory.trim().toLowerCase(),
    fileName: fileName.trim(),
    triggers: finalTriggers,
    personalNotes: extraContext.trim(),
    scope
  };
}

/**
 * Show a preview of the generated file and ask for confirmation.
 */
export async function confirmPreview(generatedContent, filePath) {
  console.log(chalk.cyan('\n--- Preview del archivo generado ---\n'));
  console.log(chalk.gray(`Destino: ${filePath}\n`));
  console.log(generatedContent);
  console.log(chalk.cyan('\n--- Fin del preview ---\n'));

  const action = await select({
    message: 'Que queres hacer?',
    choices: [
      { name: 'Confirmar y commitear', value: 'confirm' },
      { name: 'Editar un campo', value: 'edit' },
      { name: 'Cancelar', value: 'cancel' }
    ]
  });

  return action;
}

/**
 * Ask which field to edit and return the new value.
 */
export async function editField() {
  const field = await select({
    message: 'Que campo queres editar?',
    choices: [
      { name: 'Nombre', value: 'name' },
      { name: 'Descripcion', value: 'description' },
      { name: 'Triggers', value: 'triggers' },
      { name: 'Instrucciones', value: 'instructions' },
      { name: 'Notas personales', value: 'personalNotes' },
      { name: 'Categoria', value: 'category' },
      { name: 'Scope', value: 'scope' }
    ]
  });

  const newValue = await editor({
    message: `Nuevo valor para ${field}:`
  });

  return { field, value: newValue.trim() };
}

/**
 * Ask the user to select a skill file when multiple are available.
 */
export async function selectSkillFile(files) {
  const selected = await select({
    message: 'Se encontraron multiples skills. Cual queres importar?',
    choices: files.map(f => ({ name: f, value: f }))
  });
  return selected;
}

/**
 * Ask whether to overwrite or rename when file already exists.
 */
export async function handleExistingFile(filePath) {
  const action = await select({
    message: `Ya existe ${filePath}. Que queres hacer?`,
    choices: [
      { name: 'Sobreescribir', value: 'overwrite' },
      { name: 'Renombrar', value: 'rename' },
      { name: 'Cancelar', value: 'cancel' }
    ]
  });

  if (action === 'rename') {
    const newName = await input({
      message: 'Nuevo nombre del archivo (sin .md):',
      validate: v => /^[a-z0-9-]+$/.test(v.trim()) || 'Solo letras minusculas, numeros y guiones'
    });
    return { action: 'rename', newName: newName.trim() };
  }

  return { action };
}
