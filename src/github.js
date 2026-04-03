import { Octokit } from '@octokit/rest';

/**
 * Build the commit message for a skill import.
 */
export function buildCommitMessage(skillName, sourceRepo) {
  return `feat: add skill ${skillName} from ${sourceRepo}`;
}

/**
 * Build the file path in the skills repo: skills/<category>/<name>.md
 */
export function buildFilePath(skillName, category) {
  return `skills/${category}/${skillName}.md`;
}

/**
 * Check if a file already exists in the repo. Returns the file SHA if it does, null otherwise.
 */
export async function checkFileExists(octokit, owner, repo, path, branch) {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path,
      ref: branch
    });
    return data.sha;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

/**
 * Create or update a file in the GitHub repo.
 * Returns the URL of the created/updated file.
 */
export async function commitSkillFile({
  token,
  owner,
  repo,
  branch,
  filePath,
  content,
  commitMessage,
  existingSha
}) {
  const octokit = new Octokit({ auth: token });

  const params = {
    owner,
    repo,
    path: filePath,
    message: commitMessage,
    content: Buffer.from(content).toString('base64'),
    branch
  };

  if (existingSha) {
    params.sha = existingSha;
  }

  const { data } = await octokit.rest.repos.createOrUpdateFileContents(params);

  return data.content.html_url;
}

/**
 * Full commit workflow: check existence, commit, return URL.
 */
export async function publishSkill({
  token,
  owner,
  repo,
  branch,
  skillName,
  category,
  content,
  sourceRepo
}) {
  const octokit = new Octokit({ auth: token });
  const filePath = buildFilePath(skillName, category);
  const existingSha = await checkFileExists(octokit, owner, repo, filePath, branch);
  const commitMessage = buildCommitMessage(skillName, sourceRepo);

  const url = await commitSkillFile({
    token,
    owner,
    repo,
    branch,
    filePath,
    content,
    commitMessage,
    existingSha
  });

  return { url, filePath, updated: !!existingSha };
}
