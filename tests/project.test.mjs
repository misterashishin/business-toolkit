import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tools } from '../lib/tools.ts';
import { canonicalToolUrl, toolPath, feedbackUrl, repositoryUrl, selectionFromLocation, homePath } from '../lib/project.ts';

test('all tools have unique and reloadable canonical URLs', () => {
  const urls = tools.map(t => canonicalToolUrl(t.id));
  assert.equal(new Set(urls).size, tools.length);
  for (const tool of tools) {
    assert.match(tool.id, /^[a-z0-9-]+$/);
    assert.equal(selectionFromLocation(toolPath(tool.id), ''), tool.id);
    assert.equal(selectionFromLocation(homePath, '#' + tool.id), tool.id);
  }
});
test('category links and malformed history remain safe', () => {
  assert.equal(selectionFromLocation(homePath, '#category:Print%20%26%20Scan'), 'category:Print & Scan');
  assert.equal(selectionFromLocation(homePath, '#%'), '');
  assert.equal(selectionFromLocation(homePath, ''), '');
});
test('community feedback includes only the tool name, on the correct repository', () => {
  const url = new URL(feedbackUrl('bug', 'Image Converter'));
  assert.equal(url.origin + url.pathname, repositoryUrl + '/issues/new');
  assert.equal(url.searchParams.get('template'), 'bug_report.md');
  assert.equal(url.searchParams.get('title'), 'Bug: Image Converter');
  assert.equal(new URL(feedbackUrl('feature')).searchParams.get('template'), 'feature_request.md');
});
