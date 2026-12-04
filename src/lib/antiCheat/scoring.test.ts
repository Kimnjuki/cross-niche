import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getGameById } from './games';
import { defaultAnswers, scoreReadiness } from './scoring';

test('blocks RICOCHET titles when Secure Boot and TPM are missing', () => {
  const game = getGameById('cod-mw4');
  assert.ok(game);
  const answers = defaultAnswers('windows_pc');
  answers.secureBoot = 'disabled';
  answers.tpm = 'absent';
  answers.bootMode = 'legacy';
  answers.diskPartition = 'mbr';
  answers.twoFactorEnabled = true;
  answers.recoveryCodesSaved = true;

  const result = scoreReadiness(game, answers);
  assert.equal(result.band, 'blocked');
  assert.notEqual(result.score, null);
  assert.ok((result.score as number) < 60);
  assert.ok(result.findings.some((f) => f.id === 'secure-boot'));
  assert.ok(result.findings.some((f) => f.id === 'tpm'));
});

test('marks ready when Windows RICOCHET requirements are met', () => {
  const game = getGameById('warzone');
  assert.ok(game);
  const answers = defaultAnswers('windows_pc');
  answers.secureBoot = 'enabled';
  answers.tpm = '2.0';
  answers.bootMode = 'uefi';
  answers.diskPartition = 'gpt';
  answers.virtualization = 'none';
  answers.twoFactorEnabled = true;
  answers.recoveryCodesSaved = true;
  answers.overlaysPresent = false;
  answers.dmaOrCaptureHardware = false;

  const result = scoreReadiness(game, answers);
  assert.equal(result.band, 'ready');
  assert.ok((result.score as number) >= 85);
});

test('returns not_supported for Valorant on Linux', () => {
  const game = getGameById('valorant');
  assert.ok(game);
  const answers = defaultAnswers('linux_desktop');
  const result = scoreReadiness(game, answers);
  assert.equal(result.band, 'not_supported');
  assert.equal(result.score, null);
});

test('does not let strong account security erase Secure Boot blockers', () => {
  const game = getGameById('valorant');
  assert.ok(game);
  const answers = defaultAnswers('windows_pc');
  answers.secureBoot = 'disabled';
  answers.tpm = '2.0';
  answers.bootMode = 'uefi';
  answers.diskPartition = 'gpt';
  answers.twoFactorEnabled = true;
  answers.recoveryCodesSaved = true;

  const result = scoreReadiness(game, answers);
  assert.ok(['blocked', 'conditional'].includes(result.band));
  assert.ok(result.findings.some((f) => f.severity === 'blocker'));
});

test('does not apply Valorant Secure Boot gate to League of Legends', () => {
  const game = getGameById('league-of-legends');
  assert.ok(game);
  const answers = defaultAnswers('windows_pc');
  answers.secureBoot = 'disabled';
  answers.tpm = 'absent';
  answers.twoFactorEnabled = true;
  answers.recoveryCodesSaved = true;

  const result = scoreReadiness(game, answers);
  assert.notEqual(result.band, 'blocked');
  assert.equal(result.findings.some((f) => f.id === 'secure-boot'), false);
});

test('marks Fortnite unsupported on Steam Deck', () => {
  const game = getGameById('fortnite');
  assert.ok(game);
  const result = scoreReadiness(game, defaultAnswers('steam_deck'));
  assert.equal(result.band, 'not_supported');
});

test('includes FACEIT and Black Ops 7 in the matrix', () => {
  assert.ok(getGameById('faceit'));
  assert.ok(getGameById('cod-bo7'));
});
