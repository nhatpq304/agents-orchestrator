import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const HEREDOC = /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g;
const ASSIGNMENT = /^(\w+)=(.*)$/;

function splitTopLevelCommands(script) {
  const commands = [];
  let words = [];
  let word = '';
  let quote = '';
  let depth = 0;

  const endWord = () => {
    if (word) words.push(word);
    word = '';
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };

  for (const char of script) {
    if (quote) {
      if (char === quote) quote = '';
      else if (depth === 0) word += char;
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (depth > 0) continue;
    else if (';&|\n'.includes(char)) endCommand();
    else if (/\s/.test(char)) endWord();
    else word += char;
  }
  endCommand();
  return commands;
}

function expandVariables(text, variables) {
  return text
    .replace(/^~(?=\/|$)/, variables.HOME)
    .replace(/\$\{?(\w+)\}?/g, (match, name) => variables[name] ?? match);
}

function convertToWindowsPath(path) {
  return process.platform === 'win32' ? path.replace(/^\/([a-z])(?=\/|$)/i, '$1:/') : path;
}

function resolveRealPath(path) {
  try {
    return realpathSync.native(path);
  } catch {
    return path;
  }
}

function isInside(path, root) {
  const normalizedPath = path.toLowerCase();
  const normalizedRoot = root.toLowerCase();
  return normalizedPath === normalizedRoot || normalizedPath.startsWith(normalizedRoot + sep);
}

function findProjectTarget(script, startFolder, projectRoots) {
  const variables = { HOME: homedir() };
  let folder = startFolder;

  for (const words of splitTopLevelCommands(script.replace(HEREDOC, '$3'))) {
    const assignment = words.length === 1 && ASSIGNMENT.exec(words[0]);
    if (assignment) variables[assignment[1]] = expandVariables(assignment[2], variables);
    if (words[0] !== 'cd' || !words[1]) continue;

    folder = resolveRealPath(resolve(folder, convertToWindowsPath(expandVariables(words[1], variables))));
    if (projectRoots.some((root) => isInside(folder, root))) return folder;
  }
  return null;
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const projectsFolder = join(process.env.CLAUDE_PROJECT_DIR ?? input.cwd, 'projects');
const projectRoots = readdirSync(projectsFolder)
  .filter((name) => !name.startsWith('.'))
  .map((name) => resolveRealPath(join(projectsFolder, name)));
const target = input.agent_id ? null : findProjectTarget(input.tool_input.command, input.cwd, projectRoots);

if (target) {
  console.error(`Blocked: this cd would move the session into a project (${target}). Use a subshell, (cd <folder> && <command>), or git -C.`);
  process.exitCode = 2;
}
