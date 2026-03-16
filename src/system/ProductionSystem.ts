import { FACTORY_STATS, UNDERDOG_BONUS } from '../constants';
import type { Player } from '../player/Player';
import type { GridMap } from '../map/GridMap';
import { Unit } from '../entity/Unit';
import type { UnitManager } from '../entity/UnitManager';
import { Territory } from '../map/Territory';

export class ProductionSystem {
  update(dt: number, player: Player, unitManager: UnitManager, map: GridMap): void {
    const productionRate = player.getProductionRate();
    if (productionRate <= 0) return;

    // 劣勢側ボーナスの判定
    const occupationRate = Territory.getOccupationRate(map, player.team);
    let bonus = 1.0;
    if (occupationRate < UNDERDOG_BONUS.territoryThreshold) {
      bonus += UNDERDOG_BONUS.productionBonus;
    }

    for (const factory of player.factories) {
      if (factory.isConstructing || !factory.isAlive()) continue;

      // 生産間隔 = 基本間隔 / (生産比率 * ボーナス)
      const effectiveRate = productionRate * bonus;
      if (effectiveRate <= 0) continue;
      const interval = FACTORY_STATS.productionInterval / effectiveRate;

      factory.productionTimer += dt;

      if (factory.productionTimer >= interval) {
        factory.productionTimer -= interval;

        // 工場の中心付近にユニットを生成
        const spawnX = factory.gridX + Math.floor(FACTORY_STATS.requiredAreaSize / 2);
        const spawnY = factory.gridY + Math.floor(FACTORY_STATS.requiredAreaSize / 2);

        // 通行可能なスポーン位置を探す
        const pos = this.findSpawnPosition(map, spawnX, spawnY);
        if (pos) {
          const unit = new Unit(player.team, pos.x, pos.y);
          unitManager.add(unit);
        }
      }
    }
  }

  private findSpawnPosition(
    map: GridMap,
    centerX: number,
    centerY: number,
  ): { x: number; y: number } | null {
    // 中心から螺旋状に空きスロットを探す
    if (map.isPassable(centerX, centerY)) {
      return { x: centerX, y: centerY };
    }
    for (let r = 1; r <= 3; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) === r || Math.abs(dy) === r) {
            const x = centerX + dx;
            const y = centerY + dy;
            if (map.isPassable(x, y)) {
              return { x, y };
            }
          }
        }
      }
    }
    return null;
  }
}
