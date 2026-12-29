import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workflowPath = new URL('../.github/workflows/ci.yml', import.meta.url);

test('CI checks out source, configures supported Node, installs cleanly, and runs release checks', async () => {
  const workflow = await readFile(workflowPath, 'utf8');

  assert.match(workflow, /uses:\s*actions\/checkout@\S+/, 'CI must check out the source');
  assert.match(workflow, /uses:\s*actions\/setup-node@\S+/, 'CI must configure Node');

  const nodeVersion = workflow.match(/node-version:\s*["']?(\d+)["']?/);
  assert.ok(nodeVersion, 'CI must declare a Node version');
  assert.ok(Number(nodeVersion[1]) >= 20, 'CI Node version must satisfy package engines');

  const install = workflow.indexOf('- run: npm ci');
  const releaseCheck = workflow.indexOf('- run: npm run release:check');
  assert.notEqual(install, -1, 'CI must use the lockfile-backed clean install');
  assert.notEqual(releaseCheck, -1, 'CI must run the release verification gate');
  assert.ok(install < releaseCheck, 'CI must install dependencies before release checks');
});
