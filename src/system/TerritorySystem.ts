import type { Unit } from '../entity/Unit';
import type { GridMap } from '../map/GridMap';
import { Terrain } from '../constants';

export class TerritorySystem {
  update(dt: number, units: Unit[], map: GridMap): void {
    for (const unit of units) {
      if (!unit.isAlive()) continue;

      // 塗りクールダウン管理
      unit.paintCooldown -= dt;
      if (unit.paintCooldown <= 0) {
        unit.paintCooldown = 1; // 1秒ごとに塗り判定

        // ユニットの現在グリッドを自陣に塗る
        const cell = map.getCell(unit.gridX, unit.gridY);
        if (cell && cell.owner !== unit.team && cell.terrain === Terrain.Plain) {
          map.setOwner(unit.gridX, unit.gridY, unit.team);
        }

        // 隣接マスも塗る（領土拡張の速度感向上）
        const neighbors = map.getNeighbors(unit.gridX, unit.gridY);
        for (const n of neighbors) {
          const nc = map.getCell(n.x, n.y);
          if (nc && nc.owner !== unit.team && nc.terrain === Terrain.Plain) {
            // 隣接マスは確率的に塗る（50%）でバランス調整
            if (Math.random() < 0.5) {
              map.setOwner(n.x, n.y, unit.team);
            }
          }
        }
      }
    }
  }
}
