/**
 * Export Anti-Cheat Compatibility Matrix to public/data/anti-cheat-matrix.json (CC BY 4.0).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATRIX_GAMES } from '../src/lib/antiCheat/games.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, '..', 'public', 'data', 'anti-cheat-matrix.json');

const payload = {
  meta: {
    name: 'The Grid Nexus Anti-Cheat Compatibility Matrix',
    license: 'CC BY 4.0',
    attribution: 'The Grid Nexus',
    url: 'https://thegridnexus.com/tools/anti-cheat-matrix',
    dataUrl: 'https://thegridnexus.com/data/anti-cheat-matrix.json',
    generatedAt: new Date().toISOString().slice(0, 10),
    note: 'Document-based, versioned requirements — not a live device scan or safety certification.',
  },
  games: MATRIX_GAMES.map((g) => ({
    id: g.id,
    title: g.title,
    publisher: g.publisher,
    releaseStatus: g.releaseStatus,
    genre: g.genre,
    launchers: g.launchers,
    antiCheat: g.antiCheat,
    enforcementScope: g.enforcementScope ?? null,
    enforcementNotes: g.enforcementNotes ?? null,
    errorCodes: g.errorCodes ?? [],
    platformRequirements: g.platformRequirements,
    antiCheatProfiles: g.antiCheatProfiles,
    riskSignals: g.riskSignals,
    recommendedActions: g.recommendedActions,
    accountAdvice: g.accountAdvice ?? [],
    lastUpdated: g.lastUpdated,
  })),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`Wrote ${payload.games.length} games → ${outPath}`);
