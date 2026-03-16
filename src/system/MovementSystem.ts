import { UnitState } from '../constants';
import type { Unit } from '../entity/Unit';

export class MovementSystem {
  update(dt: number, units: Unit[]): void {
    for (const unit of units) {
      if (!unit.isAlive()) continue;
      if (unit.state === UnitState.Fighting) continue;

      // パスに沿って移動
      if (unit.currentPath.length > 0) {
        this.moveAlongPath(dt, unit);
      } else {
        // スムーズ座標をグリッド座標に近づける（残りの補間）
        this.snapToGrid(dt, unit);
      }
    }
  }

  private moveAlongPath(dt: number, unit: Unit): void {
    const target = unit.currentPath[0];
    const dx = target.x - unit.worldX;
    const dy = target.y - unit.worldY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.01) {
      // グリッドに到達
      unit.worldX = target.x;
      unit.worldY = target.y;
      unit.gridX = target.x;
      unit.gridY = target.y;
      unit.currentPath.shift();

      if (unit.currentPath.length === 0) {
        unit.state = UnitState.Idle;
      }
    } else {
      // 移動中
      const speed = unit.moveSpeed;
      const move = speed * dt;
      if (move >= dist) {
        unit.worldX = target.x;
        unit.worldY = target.y;
        unit.gridX = target.x;
        unit.gridY = target.y;
        unit.currentPath.shift();
      } else {
        unit.worldX += (dx / dist) * move;
        unit.worldY += (dy / dist) * move;
        // グリッド座標は最も近い整数座標
        unit.gridX = Math.round(unit.worldX);
        unit.gridY = Math.round(unit.worldY);
      }
      unit.state = UnitState.Moving;
    }
  }

  private snapToGrid(dt: number, unit: Unit): void {
    const dx = unit.gridX - unit.worldX;
    const dy = unit.gridY - unit.worldY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0.01) {
      const speed = unit.moveSpeed * 2;
      const move = speed * dt;
      if (move >= dist) {
        unit.worldX = unit.gridX;
        unit.worldY = unit.gridY;
      } else {
        unit.worldX += (dx / dist) * move;
        unit.worldY += (dy / dist) * move;
      }
    }
  }
}
