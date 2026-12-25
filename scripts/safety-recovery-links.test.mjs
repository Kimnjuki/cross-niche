import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  assertVerdictCoverage,
  gameLinksForVerdict,
  preferredScenarios,
  recoveryLinksForVerdict,
  relatedVerdicts,
  verdictsForRecovery,
} from './lib/safety-recovery-links.mjs';

const verdicts = JSON.parse(fs.readFileSync('src/data/safety-verdicts.json', 'utf8')).verdicts;
const recoveryPages = JSON.parse(fs.readFileSync('src/data/recovery-playbooks.json', 'utf8')).pages;
const games = JSON.parse(fs.readFileSync('src/data/game-library.json', 'utf8')).games;
const bySlug = new Map(verdicts.map((verdict) => [verdict.slug, verdict]));

test('every safety verdict has a recovery-platform mapping', () => {
  assert.doesNotThrow(() => assertVerdictCoverage(verdicts));
  assert.equal(verdicts.length, 26);
});

test('preferred scenarios follow the risk type', () => {
  assert.deepEqual(preferredScenarios(bySlug.get('free-game-cheats-aimbot')), [
    'suspected-malware',
    'account-stolen',
  ]);
  assert.deepEqual(preferredScenarios(bySlug.get('xbox-gift-card-scams')), [
    'account-stolen',
    'unauthorized-purchase',
  ]);
  assert.deepEqual(preferredScenarios(bySlug.get('steam-account-phishing')), ['account-stolen']);
});

test('recovery links resolve to real playbook URLs and stay deduplicated', () => {
  const links = recoveryLinksForVerdict(bySlug.get('free-game-cheats-aimbot'), recoveryPages);
  assert.ok(links.length > 0);
  assert.ok(links.some((link) => link.url === '/recover/steam/suspected-malware'));
  assert.ok(links.some((link) => link.url === '/recover/epic-games/account-stolen'));
  assert.equal(new Set(links.map((link) => link.url)).size, links.length);

  assert.deepEqual(recoveryLinksForVerdict(bySlug.get('mod-apk-sites'), recoveryPages), []);
});

test('reverse lookup finds verdicts for a platform/scenario', () => {
  const found = verdictsForRecovery('steam', 'account-stolen', verdicts, { limit: 10 });
  assert.ok(found.some((verdict) => verdict.slug === 'steam-account-phishing'));
  assert.ok(found.some((verdict) => verdict.slug === 'free-game-cheats-aimbot'));
});

test('related verdicts exclude the current verdict and favor the cluster', () => {
  const related = relatedVerdicts(bySlug.get('free-game-cheats-aimbot'), verdicts, { limit: 4 });
  assert.ok(related.length > 0);
  assert.ok(!related.some((verdict) => verdict.slug === 'free-game-cheats-aimbot'));
  assert.ok(related.some((verdict) => verdict.slug === 'cracked-game-downloads'));
});

test('game links filter to slugs that exist in the game library', () => {
  const links = gameLinksForVerdict(bySlug.get('fake-support-recovery'), games);
  assert.ok(links.length > 0);
  assert.ok(links.every((link) => games.some((game) => game.slug === link.slug)));
  assert.ok(!links.some((link) => link.slug === 'epic-games'));
});

test('coverage fails loudly on an unmapped verdict', () => {
  assert.throws(() => assertVerdictCoverage([...verdicts, { slug: 'new-unmapped-verdict' }]), /No recovery-platform mapping/);
});