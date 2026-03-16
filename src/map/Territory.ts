import { TeamId, FACTORY_STATS, Terrain } from '../constants';
import { GridMap } from './GridMap';

export class Territory {
  /**
   * 工場を建設可能な4x4領域の左上座標を探す。
   * 条件: 全16マスが指定チームの領土かつ平地で、既存工場と重ならないこと。
   */
  static findBuildablePositions(
    map: GridMap,
    team: TeamId,
    occupiedCells: Set<string>,
  ): { x: number; y: number }[] {
    const size = FACTORY_STATS.requiredAreaSize;
    const positions: { x: number; y: number }[] = [];

    for (let y = 0; y <= map.height - size; y++) {
      for (let x = 0; x <= map.width - size; x++) {
        if (Territory.canBuildAt(map, x, y, team, occupiedCells)) {
          positions.push({ x, y });
        }
      }
    }

    return positions;
  }

  /** 特定の4x4位置に工場を建設可能か */
  static canBuildAt(
    map: GridMap,
    startX: number,
    startY: number,
    team: TeamId,
    occupiedCells: Set<string>,
  ): boolean {
    const size = FACTORY_STATS.requiredAreaSize;
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const x = startX + dx;
        const y = startY + dy;
        if (!map.isInBounds(x, y)) return false;

        const cell = map.getCell(x, y);
        if (!cell) return false;
        if (cell.owner !== team) return false;
        if (cell.terrain !== Terrain.Plain) return false;
        if (occupiedCells.has(`${x},${y}`)) return false;
      }
    }
    return true;
  }

  /** 工場破壊時: 工場が占有していたセル周囲の領土を中立化する */
  static neutralizeAroundFactory(
    map: GridMap,
    factoryX: number,
    factoryY: number,
    team: TeamId,
  ): void {
    const size = FACTORY_STATS.requiredAreaSize;
    const radius = 2; // 周囲2マスも中立化

    for (let dy = -radius; dy < size + radius; dy++) {
      for (let dx = -radius; dx < size + radius; dx++) {
        const x = factoryX + dx;
        const y = factoryY + dy;
        const cell = map.getCell(x, y);
        if (cell && cell.owner === team) {
          map.setOwner(x, y, TeamId.Neutral);
        }
      }
    }
  }

  /** 占有率を計算（0.0〜1.0） */
  static getOccupationRate(map: GridMap, team: TeamId): number {
    const passable = map.countPassableCells();
    if (passable === 0) return 0;
    return map.countTerritory(team) / passable;
  }
}
