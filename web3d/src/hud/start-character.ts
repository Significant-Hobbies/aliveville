import type { CharacterAppearance, PlayerAction, TickSummary } from '../../../src/types.ts';

export async function startCharacter(
  send: (action: PlayerAction) => Promise<TickSummary | null>,
  npcId: string | null,
  name?: string,
  appearance?: CharacterAppearance
): Promise<boolean> {
  const choice: PlayerAction = npcId
    ? { type: 'choose_character', targetId: npcId, appearance }
    : { type: 'set_name', name: name || 'Wanderer', appearance };
  const summary = await send(choice);
  // Even a rejected choice can return a successful tick with other actors' actions.
  return (
    summary?.actions.some(({ action }) => {
      if (action.actorId !== 'player') return false;
      return choice.type === 'choose_character'
        ? action.type === choice.type && action.targetId === choice.targetId
        : action.type === choice.type && action.name === choice.name;
    }) ?? false
  );
}
