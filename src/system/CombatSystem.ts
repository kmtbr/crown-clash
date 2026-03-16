import { UnitState, UNIT_STATS } from '../constants';
import type { Unit } from '../entity/Unit';
import type { UnitManager } from '../entity/UnitManager';
import type { Headquarters } from '../entity/Headquarters';
import type { Factory } from '../entity/Factory';
import type { GridMap } from '../map/GridMap';
import { Territory } from '../map/Territory';
import type { Player } from '../player/Player';

export interface CombatEvents {
  onFactoryDestroyed?: (factory: Factory, attacker: Unit) => void;
  onHQDestroyed?: (hq: Headquarters) => void;
}

export class CombatSystem {
  private events: CombatEvents;

  constructor(events: CombatEvents = {}) {
    this.events = events;
  }

  update(
    dt: number,
    unitManager: UnitManager,
    players: Player[],
    map: GridMap,
  ): void {
    const allUnits = unitManager.getAll();

    for (const unit of allUnits) {
      if (!unit.isAlive()) continue;

      unit.attackCooldown -= dt;
      if (unit.attackCooldown > 0) continue;

      // 隣接する敵ユニットを探す
      const enemies = unitManager.getAdjacentEnemies(unit);
      if (enemies.length > 0) {
        // 最もHPが低い敵を攻撃
        const target = enemies.reduce((a, b) => a.hp < b.hp ? a : b);
        const killed = target.takeDamage(unit.attack);
        unit.attackCooldown = UNIT_STATS.attackInterval;
        unit.state = UnitState.Fighting;

        if (killed) {
          // 撃破 → UnitManagerのremoveDestroyedで処理
        }
        continue;
      }

      // 隣接する敵の建設物を探す
      for (const player of players) {
        if (player.team === unit.team) continue;

        // 工場への攻撃
        for (const factory of player.factories) {
          if (!factory.isAlive()) continue;
          if (this.isAdjacentToBuilding(unit, factory.gridX, factory.gridY, 4)) {
            const destroyed = factory.takeDamage(unit.attack);
            unit.attackCooldown = UNIT_STATS.attackInterval;
            unit.state = UnitState.Fighting;

            if (destroyed && this.events.onFactoryDestroyed) {
              // 工場破壊 → 領土中立化
              Territory.neutralizeAroundFactory(map, factory.gridX, factory.gridY, player.team);
              this.events.onFactoryDestroyed(factory, unit);
            }
            break;
          }
        }

        // 本拠地への攻撃
        if (this.isAdjacentToBuilding(unit, player.headquarters.gridX, player.headquarters.gridY, 1)) {
          // 本拠地は防御力でダメージ軽減
          const destroyed = player.headquarters.takeDamage(unit.attack);
          unit.attackCooldown = UNIT_STATS.attackInterval;
          unit.state = UnitState.Fighting;

          if (destroyed && this.events.onHQDestroyed) {
            this.events.onHQDestroyed(player.headquarters);
          }
        }
      }

      // 戦闘対象がいなければIdle
      if (unit.attackCooldown <= 0) {
        if (unit.state === UnitState.Fighting) {
          unit.state = UnitState.Idle;
        }
      }
    }

    // 撃破されたユニットを除去
    unitManager.removeDestroyed();
  }

  private isAdjacentToBuilding(
    unit: Unit,
    buildingX: number,
    buildingY: number,
    buildingSize: number,
  ): boolean {
    // ユニットが建物の隣接セルにいるか
    for (let dy = -1; dy <= buildingSize; dy++) {
      for (let dx = -1; dx <= buildingSize; dx++) {
        if (dx >= 0 && dx < buildingSize && dy >= 0 && dy < buildingSize) continue; // 建物内部はスキップ
        if (unit.gridX === buildingX + dx && unit.gridY === buildingY + dy) {
          return true;
        }
      }
    }
    return false;
  }
}
