# Blecx Skill Importer

CLI interactiva para importar, adaptar y commitear skills de repositorios GitHub a tu repositorio personal de skills para Claude Code.

## Instalacion

```bash
git clone https://github.com/TU-USUARIO/blecx-skill-importer.git
cd blecx-skill-importer
npm install
cp .env.example .env
# Editar .env con tu GITHUB_TOKEN y datos del repo de skills
```

## Uso

```bash
# Con URL directa
node index.js https://github.com/user/repo/blob/main/skills/pdf.md

# Interactivo (te pide la URL)
node index.js
```

## Flujo

1. Ingresa la URL del repo o archivo de la skill
2. El sistema descarga y analiza el contenido
3. Responde las preguntas de adaptacion (categoria, triggers, scope, etc.)
4. Revisa el preview del archivo generado
5. Confirma para commitear al repo de skills

## Variables de Entorno

| Variable | Descripcion |
|---|---|
| `GITHUB_TOKEN` | Token de GitHub con permisos de escritura al repo de skills |
| `SKILLS_REPO_OWNER` | Owner del repo de skills (tu usuario de GitHub) |
| `SKILLS_REPO_NAME` | Nombre del repo de skills |
| `SKILLS_DEFAULT_BRANCH` | Branch del repo (default: `main`) |

## Estructura del repo de skills

Las skills se organizan por categoria:

```
skills/
├── global/
│   └── pdf-creator.md
├── blecx/
│   └── deploy-helper.md
└── sullair/
    └── sap-integration.md
```
