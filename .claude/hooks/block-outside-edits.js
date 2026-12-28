#!/usr/bin/env node
const { lstatSync, readFileSync, realpathSync } = require('node:fs');
const { homedir, tmpdir } = require('node:os');
const { basename, dirname, isAbsolute, join, relative, resolve, sep } = require('node:path');

const PROJECT_ROOT = resolve(__dirname, '..', '..');
const LINKED_PROJECTS_FILE = join(PROJECT_ROOT, '.claude', 'linked-projects.local.json');
const MEMORY_SLUG = PROJECT_ROOT.replace(/[^a-zA-Z0-9]/g, '-');
const MEMORY_DIR = join(homedir(), '.claude', 'projects', MEMORY_SLUG, 'memory');
const CLAUDE_TEMP_DIR = join(tmpdir(), 'claude');

function expandPath(filePath) {
  return filePath.replace(/^~(?=[\\/]|$)/, () => homedir()).replace(/^\/([a-zA-Z])\//, '$1:/');
}

function checkExists(path) {
  return lstatSync(path, { throwIfNoEntry: false }) !== undefined;
}

// Call only inside the try below: a malformed file must block the edit, not crash the hook.
function readLinkedProjects() {
  if (!checkExists(LINKED_PROJECTS_FILE)) {
    return [];
  }
  const names = JSON.parse(readFileSync(LINKED_PROJECTS_FILE, 'utf8'));
  return names.map((name) => resolve(PROJECT_ROOT, '..', name));
}

// Follows links and junctions, so one inside an allowed folder cannot lead an edit outside them.
function resolveRealPath(path) {
  if (checkExists(path) || dirname(path) === path) {
    return realpathSync.native(path);
  }
  return join(resolveRealPath(dirname(path)), basename(path));
}

function getPathWithin(folder, target) {
  const path = relative(resolveRealPath(folder), target);
  const isOutside = path === '..' || path.startsWith(`..${sep}`) || isAbsolute(path);
  return isOutside ? null : path;
}

function isScratchpadPath(target) {
  const path = getPathWithin(CLAUDE_TEMP_DIR, target);
  return path !== null && path.split(sep).slice(0, -1).includes('scratchpad');
}

function isAllowed(target) {
  return (
    [PROJECT_ROOT, ...readLinkedProjects()].some((folder) => getPathWithin(folder, target) !== null) ||
    getPathWithin(MEMORY_DIR, target) !== null ||
    isScratchpadPath(target)
  );
}

// Exit code 2 blocks the call. Any other failure code would let the edit through.
function blockEdit(reason) {
  console.error(reason);
  process.exit(2);
}

try {
  const { cwd, tool_input: toolInput } = JSON.parse(readFileSync(0, 'utf8'));
  const filePath = toolInput.file_path ?? toolInput.notebook_path;
  const target = resolveRealPath(resolve(cwd ?? PROJECT_ROOT, expandPath(filePath)));

  if (!isAllowed(target)) {
    blockEdit(
      `Blocked: ${target} is outside ${PROJECT_ROOT} and its linked projects. The user does not allow edits outside these folders. ` +
        'Do not make this change another way, such as through the shell. Tell the user what is blocked.'
    );
  }
} catch (error) {
  blockEdit(`Blocked: could not check the edit path (${error.message}).`);
}
