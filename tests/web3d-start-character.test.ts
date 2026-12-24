import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { runTick } from '../src/simulation.ts';
import type { World } from '../src/types.ts';
import { startCharacter } from '../web3d/src/hud/start-character.ts';

const village = (): World =>
  JSON.parse(readFileSync(new URL('../worlds/village.json', import.meta.url), 'utf8'));

it('allows a manual retry when the store cannot send a selection', async () => {
  expect(await startCharacter(async () => null, null, 'River')).toBe(false);
  const world = village();
  const look = { palette: ['#123456', '#234567', '#345678'] };
  expect(await startCharacter((a) => runTick(world, a), null, 'River', look)).toBe(true);
  expect(world.player.name).toBe('River');
  expect(world.player.appearance?.palette).toEqual(look.palette);
});

it('only accepts the requested character from a successful tick', async () => {
  const world = village();
  expect(await startCharacter((a) => runTick(world, a), 'missing')).toBe(false);
  expect(
    await startCharacter(() => runTick(world, { type: 'set_name', name: 'River' }), 'mira')
  ).toBe(false);
  expect(await startCharacter((a) => runTick(world, a), 'mira')).toBe(true);
  expect(world.player.characterId).toBe('mira');
});
