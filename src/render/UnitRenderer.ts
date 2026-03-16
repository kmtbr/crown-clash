import { CELL_PIXEL_SIZE, TeamId, COLORS, UNIT_STATS } from '../constants';
import { Unit } from '../entity/Unit';

export class UnitRenderer {
  render(ctx: CanvasRenderingContext2D, units: Unit[]): void {
    for (const unit of units) {
      if (!unit.isAlive()) continue;
      this.drawUnit(ctx, unit);
    }
  }

  private drawUnit(ctx: CanvasRenderingContext2D, unit: Unit): void {
    const cx = unit.worldX * CELL_PIXEL_SIZE + CELL_PIXEL_SIZE / 2;
    const cy = unit.worldY * CELL_PIXEL_SIZE + CELL_PIXEL_SIZE / 2;
    const radius = CELL_PIXEL_SIZE * 0.35;

    // ユニット本体（円）
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = unit.team === TeamId.Player ? COLORS.playerUnit : COLORS.enemyUnit;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // HPバー
    if (unit.hp < UNIT_STATS.hp) {
      const barW = CELL_PIXEL_SIZE * 0.8;
      const barH = 2;
      const barX = cx - barW / 2;
      const barY = cy - radius - 4;
      const hpRatio = unit.hp / unit.maxHp;

      ctx.fillStyle = COLORS.hpBarBg;
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = hpRatio > 0.5 ? COLORS.hpBarGreen : COLORS.hpBarRed;
      ctx.fillRect(barX, barY, barW * hpRatio, barH);
    }

    // 行動意図矢印
    if (unit.targetGridX !== null && unit.targetGridY !== null) {
      const dx = unit.targetGridX - unit.gridX;
      const dy = unit.targetGridY - unit.gridY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.1) {
        const ndx = dx / dist;
        const ndy = dy / dist;
        const arrowLen = CELL_PIXEL_SIZE * 0.5;
        const ax = cx + ndx * arrowLen;
        const ay = cy + ndy * arrowLen;

        ctx.beginPath();
        ctx.moveTo(cx + ndx * radius, cy + ndy * radius);
        ctx.lineTo(ax, ay);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }
}
