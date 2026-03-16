import type { Player } from '../player/Player';
import type { GridMap } from '../map/GridMap';
import { Factory } from '../entity/Factory';
import { Territory } from '../map/Territory';
import { FACTORY_STATS } from '../constants';

export class ConstructionSystem {
  /** 建設中の工場のタイマーを進める */
  updateConstruction(dt: number, players: Player[]): void {
    for (const player of players) {
      for (const factory of player.factories) {
        factory.updateConstruction(dt);
      }
    }
  }

  /** 工場建設を試みる。成功したらFactoryを返す。 */
  tryBuildFactory(
    player: Player,
    map: GridMap,
    allFactories: Factory[],
  ): Factory | null {
    const cost = player.getNextFactoryCost();
    if (player.energy < cost) return null;

    // 既存工場が占有しているセルのSetを作成
    const occupiedCells = new Set<string>();
    for (const f of allFactories) {
      for (const c of f.getOccupiedCells()) {
        occupiedCells.add(`${c.x},${c.y}`);
      }
    }

    // 建設可能な位置を探す
    const positions = Territory.findBuildablePositions(map, player.team, occupiedCells);
    if (positions.length === 0) return null;

    // 本拠地から最も近い位置を選ぶ
    const hqX = player.headquarters.gridX;
    const hqY = player.headquarters.gridY;
    let bestPos = positions[0];
    let bestDist = Infinity;
    for (const pos of positions) {
      const centerX = pos.x + FACTORY_STATS.requiredAreaSize / 2;
      const centerY = pos.y + FACTORY_STATS.requiredAreaSize / 2;
      const dist = Math.abs(centerX - hqX) + Math.abs(centerY - hqY);
      if (dist < bestDist) {
        bestDist = dist;
        bestPos = pos;
      }
    }

    // コストを支払って建設開始
    player.energy -= cost;
    const factory = new Factory(player.team, bestPos.x, bestPos.y);
    player.addFactory(factory);

    return factory;
  }
}
