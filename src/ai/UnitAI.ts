import {
  GlobalCommand, UnitState, TeamId, COMBAT_STATS,
  UNIT_STATS, Terrain,
} from '../constants';
import type { Unit } from '../entity/Unit';
import type { UnitManager } from '../entity/UnitManager';
import type { GridMap } from '../map/GridMap';
import { Pathfinding } from '../map/Pathfinding';
import type { Headquarters } from '../entity/Headquarters';
import type { Factory } from '../entity/Factory';
import { MapGenerator } from '../map/MapGenerator';

export class UnitAI {
  private pathCache = new Map<number, number>(); // unitId → 最後にパスを計算したフレーム
  private frameCount = 0;

  update(
    units: Unit[],
    command: GlobalCommand,
    team: TeamId,
    unitManager: UnitManager,
    map: GridMap,
    enemyHQ: Headquarters,
    friendlyFactories: Factory[],
    enemyFactories: Factory[],
  ): void {
    this.frameCount++;

    for (const unit of units) {
      if (!unit.isAlive()) continue;
      if (unit.team !== team) continue;
      if (unit.state === UnitState.Fighting) continue;

      this.decideAction(
        unit, command, unitManager, map,
        enemyHQ, friendlyFactories, enemyFactories,
      );
    }
  }

  private decideAction(
    unit: Unit,
    command: GlobalCommand,
    unitManager: UnitManager,
    map: GridMap,
    enemyHQ: Headquarters,
    friendlyFactories: Factory[],
    enemyFactories: Factory[],
  ): void {
    switch (command) {
      case GlobalCommand.FreeAction:
        this.freeAction(unit, unitManager, map, enemyFactories);
        break;
      case GlobalCommand.AllAttack:
        this.allAttack(unit, map, enemyHQ);
        break;
      case GlobalCommand.Defend:
        this.defend(unit, map, friendlyFactories);
        break;
      case GlobalCommand.Rally:
        this.rally(unit, map);
        break;
      case GlobalCommand.Sabotage:
        this.sabotage(unit, map, enemyFactories, enemyHQ);
        break;
    }
  }

  /** 自由行動: 戦闘判定→領土拡張→待機 */
  private freeAction(
    unit: Unit,
    unitManager: UnitManager,
    map: GridMap,
    _enemyFactories: Factory[],
  ): void {
    // 戦闘判定: 視界内の敵
    const nearbyEnemies = this.getEnemiesInRange(unit, unitManager, UNIT_STATS.visionRange);
    if (nearbyEnemies.length > 0) {
      const myStrength = this.getLocalStrength(unit, unitManager, 3);
      const enemyStrength = nearbyEnemies.reduce((sum, e) => sum + e.hp, 0);
      const ratio = myStrength / Math.max(enemyStrength, 1);

      if (ratio >= COMBAT_STATS.engageThreshold) {
        // 交戦: 最寄りの敵に向かう
        const closest = this.getClosestUnit(unit, nearbyEnemies);
        if (closest) this.moveToward(unit, closest.gridX, closest.gridY, map);
        return;
      } else if (ratio <= COMBAT_STATS.retreatThreshold) {
        // 退避: 自陣方向に退く
        this.retreat(unit, map);
        return;
      }
      // 様子見: 移動しない
      return;
    }

    // 領土拡張: 最寄りの未塗領土へ
    if (unit.currentPath.length === 0 || this.shouldRecalcPath(unit.id)) {
      const target = this.findNearestUnpaintedCell(unit, map);
      if (target) {
        this.moveToward(unit, target.x, target.y, map);
      }
    }
  }

  /** 全軍突撃: 敵本拠地へ */
  private allAttack(unit: Unit, map: GridMap, enemyHQ: Headquarters): void {
    if (unit.currentPath.length === 0 || this.shouldRecalcPath(unit.id)) {
      this.moveToward(unit, enemyHQ.gridX, enemyHQ.gridY, map);
    }
  }

  /** 拠点防衛: 最寄りの工場付近に留まる */
  private defend(unit: Unit, map: GridMap, friendlyFactories: Factory[]): void {
    if (friendlyFactories.length === 0) {
      // 工場がない→本拠地方面に戻る
      this.rally(unit, map);
      return;
    }

    // 最寄りの工場を見つける
    let closest = friendlyFactories[0];
    let bestDist = Infinity;
    for (const f of friendlyFactories) {
      if (!f.isAlive() || f.isConstructing) continue;
      const dist = Math.abs(f.gridX + 2 - unit.gridX) + Math.abs(f.gridY + 2 - unit.gridY);
      if (dist < bestDist) {
        bestDist = dist;
        closest = f;
      }
    }

    // 工場から3グリッド以内にいなければ移動
    const targetX = closest.gridX + 2;
    const targetY = closest.gridY + 2;
    const dist = Math.abs(unit.gridX - targetX) + Math.abs(unit.gridY - targetY);
    if (dist > 3) {
      this.moveToward(unit, targetX, targetY, map);
    }
  }

  /** 集結: 本拠地付近に集合 */
  private rally(unit: Unit, map: GridMap): void {
    const hqPos = unit.team === TeamId.Player ? MapGenerator.playerHQPos : MapGenerator.enemyHQPos;
    const hqX = hqPos.x;
    const hqY = hqPos.y;
    const dist = Math.abs(unit.gridX - hqX) + Math.abs(unit.gridY - hqY);
    if (dist > 5) {
      this.moveToward(unit, hqX, hqY, map);
    }
  }

  /** 破壊工作: 敵の建設物を優先攻撃 */
  private sabotage(
    unit: Unit,
    map: GridMap,
    enemyFactories: Factory[],
    enemyHQ: Headquarters,
  ): void {
    // 最寄りの敵工場を探す
    let bestTarget: { x: number; y: number } | null = null;
    let bestDist = Infinity;

    for (const f of enemyFactories) {
      if (!f.isAlive()) continue;
      const dist = Math.abs(f.gridX + 2 - unit.gridX) + Math.abs(f.gridY + 2 - unit.gridY);
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = { x: f.gridX + 2, y: f.gridY + 2 };
      }
    }

    if (bestTarget) {
      this.moveToward(unit, bestTarget.x, bestTarget.y, map);
    } else {
      // 敵工場がなければ本拠地を攻撃
      this.moveToward(unit, enemyHQ.gridX, enemyHQ.gridY, map);
    }
  }

  // --- ヘルパー ---

  private moveToward(unit: Unit, targetX: number, targetY: number, map: GridMap): void {
    // パスファインディング（頻繁な再計算を避ける）
    if (!this.shouldRecalcPath(unit.id) && unit.currentPath.length > 0) return;

    const path = Pathfinding.findPath(map, unit.gridX, unit.gridY, targetX, targetY);
    if (path.length > 0) {
      unit.currentPath = path;
      unit.setTarget(targetX, targetY);
      unit.state = UnitState.Moving;
      this.pathCache.set(unit.id, this.frameCount);
    }
  }

  private shouldRecalcPath(unitId: number): boolean {
    const lastCalc = this.pathCache.get(unitId) ?? 0;
    return this.frameCount - lastCalc > 30; // 約0.5秒ごとに再計算
  }

  private getEnemiesInRange(unit: Unit, unitManager: UnitManager, range: number): Unit[] {
    return unitManager.getAll().filter(u =>
      u.isAlive() &&
      u.team !== unit.team &&
      Math.abs(u.gridX - unit.gridX) + Math.abs(u.gridY - unit.gridY) <= range
    );
  }

  private getLocalStrength(unit: Unit, unitManager: UnitManager, range: number): number {
    return unitManager.getAll()
      .filter(u =>
        u.isAlive() &&
        u.team === unit.team &&
        Math.abs(u.gridX - unit.gridX) + Math.abs(u.gridY - unit.gridY) <= range
      )
      .reduce((sum, u) => sum + u.hp, 0);
  }

  private getClosestUnit(unit: Unit, targets: Unit[]): Unit | null {
    let closest: Unit | null = null;
    let bestDist = Infinity;
    for (const t of targets) {
      const dist = Math.abs(t.gridX - unit.gridX) + Math.abs(t.gridY - unit.gridY);
      if (dist < bestDist) {
        bestDist = dist;
        closest = t;
      }
    }
    return closest;
  }

  private retreat(unit: Unit, map: GridMap): void {
    const hqPos = unit.team === TeamId.Player ? MapGenerator.playerHQPos : MapGenerator.enemyHQPos;
    this.moveToward(unit, hqPos.x, hqPos.y, map);
  }

  private findNearestUnpaintedCell(
    unit: Unit,
    map: GridMap,
  ): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null;
    let bestDist = Infinity;

    const searchRadius = 10;
    for (let dy = -searchRadius; dy <= searchRadius; dy++) {
      for (let dx = -searchRadius; dx <= searchRadius; dx++) {
        const x = unit.gridX + dx;
        const y = unit.gridY + dy;
        const cell = map.getCell(x, y);
        if (!cell) continue;
        if (cell.terrain !== Terrain.Plain) continue;
        if (cell.owner === unit.team) continue;

        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist < bestDist) {
          bestDist = dist;
          best = { x, y };
        }
      }
    }

    return best;
  }
}
