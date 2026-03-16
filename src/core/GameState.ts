import { TeamId } from '../constants';
import type { Player } from '../player/Player';
import type { GridMap } from '../map/GridMap';
import type { UnitManager } from '../entity/UnitManager';

export interface GameState {
  elapsedTime: number;
  isPaused: boolean;
  isGameOver: boolean;
  winner: TeamId | null;
  players: [Player, Player]; // [human, cpu]
  gridMap: GridMap;
  unitManager: UnitManager;
}

export function createInitialGameState(
  players: [Player, Player],
  gridMap: GridMap,
  unitManager: UnitManager,
): GameState {
  return {
    elapsedTime: 0,
    isPaused: false,
    isGameOver: false,
    winner: null,
    players,
    gridMap,
    unitManager,
  };
}
