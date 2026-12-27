import { expect, test, vi } from 'vitest';
import { createFirstWalk } from '../web3d/src/controls/first-walk.ts';

test('only one outcome after one unit of horizontal travel following a confirmed start', () => {
  const track = vi.fn();
  const walk = createFirstWalk(track);
  walk.step(3, 4);
  walk.begin();
  walk.step(0, 0);
  walk.step(Number.NaN, 0);
  walk.step(0.3, 0.4);
  expect(track).not.toHaveBeenCalled();
  walk.step(-0.5, 0);
  for (let i = 0; i < 1000; i++) walk.step(0, 1);
  walk.begin();
  walk.step(0, 2);
  expect(track).toHaveBeenCalledTimes(1);
});

test('a new character resets partial progress and a failing tracker never retries', () => {
  const track = vi.fn(() => {
    throw new Error('tracker blocked');
  });
  const walk = createFirstWalk(track);
  walk.begin();
  walk.step(0.7, 0);
  walk.begin();
  walk.step(0, 0.7);
  expect(track).not.toHaveBeenCalled();
  walk.step(0, 0.4);
  walk.step(3, 4);
  expect(track).toHaveBeenCalledTimes(1);
});

test.each([
  { search: '', webdriver: false, expected: 1 },
  { search: '?utm_source=archive', webdriver: undefined, expected: 1 },
  { search: '', webdriver: true, expected: 0 },
  { search: '?utm_source=archive', webdriver: true, expected: 0 },
  { search: '?fleet_qa=1', webdriver: false, expected: 0 },
  { search: '?fleet_internal=1', webdriver: false, expected: 0 },
  { search: '?fleet_qa=0&fleet_qa=1', webdriver: false, expected: 0 },
  { search: '?fleet_internal=1', webdriver: true, expected: 0 },
])('first walk actor webdriver=$webdriver query=$search', async ({
  search,
  webdriver,
  expected,
}) => {
  const track = vi.fn();
  vi.resetModules();
  vi.stubGlobal('window', { navigator: { webdriver }, location: { search }, appHealth: { track } });
  try {
    const { firstWalk } = await import('../web3d/src/controls/first-walk.ts');
    firstWalk.begin();
    firstWalk.step(1, 0);
    firstWalk.step(0, 1);
    expect(track.mock.calls).toEqual(expected ? [['game.first_walk']] : []);
  } finally {
    vi.unstubAllGlobals();
  }
});
