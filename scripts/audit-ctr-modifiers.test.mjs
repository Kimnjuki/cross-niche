import test from 'node:test';
import assert from 'node:assert/strict';
import { applyModifier, buildSuggestion, hasModifier, suggestModifier } from './audit-ctr-modifiers.mjs';

test('hasModifier recognises every supported bracket', () => {
  assert.equal(hasModifier('Foo [2026]'), true);
  assert.equal(hasModifier('Foo [2026 Review]'), true);
  assert.equal(hasModifier('Foo [Guide]'), true);
  assert.equal(hasModifier('Foo [Breaking]'), true);
  assert.equal(hasModifier('Foo [Security Alert]'), true);
  assert.equal(hasModifier('Foo 2026'), false);
  assert.equal(hasModifier('Foo (2026 Update)'), false);
});

test('suggestModifier maps editorial cues to the right modifier', () => {
  assert.equal(suggestModifier({ metaTitle: 'How to Secure Your Steam Account', tags: [] }), ' [Guide]');
  assert.equal(suggestModifier({ metaTitle: 'Elden Ring Review', tags: [] }), ' [2026 Review]');
  assert.equal(suggestModifier({ metaTitle: 'Server Outage: What Players Need to Know', tags: [] }), ' [Breaking]');
  assert.equal(suggestModifier({ metaTitle: 'New Malware Campaign Targets Gamers', tags: [] }), ' [Security Alert]');
  assert.equal(suggestModifier({ metaTitle: 'Best Gaming GPUs 2026', tags: [] }), ' [2026]');
  assert.equal(suggestModifier({ metaTitle: 'Some Neutral Update', tags: [] }), ' [2026]');
});

test('applyModifier keeps the modifier intact and inside the SERP budget', () => {
  const result = applyModifier(
    'A Very Long Article Title About Gaming Security That Keeps Going And Going',
    ' [Guide]',
  );
  assert.match(result, /\[Guide\]$/);
  assert.ok(result.length <= 70);
  assert.equal((result.match(/\[/g) ?? []).length, (result.match(/\]/g) ?? []).length);
});

test('applyModifier preserves the brand suffix when it fits', () => {
  const result = applyModifier('Steam Account Security Guide | The Grid Nexus', ' [Guide]');
  assert.match(result, /\[Guide\] \| The Grid Nexus$/);
  assert.ok(result.length <= 60);
});

test('applyModifier drops an oversized brand rather than truncating the modifier', () => {
  const result = applyModifier(
    'An Extremely Long Article Title About Multiplayer Game Security And Account Protection That Goes On',
    ' [Security Alert]',
  );
  assert.match(result, /\[Security Alert\]$/);
  assert.ok(result.length <= 70);
});

test('buildSuggestion returns null when a modifier already exists', () => {
  assert.equal(buildSuggestion({ slug: 'x', metaTitle: 'Already Optimized [Guide]' }), null);
  assert.equal(buildSuggestion({ slug: 'y', metaTitle: 'Plain Title' }).suggested, 'Plain Title [2026]');
});