import { CELL_PIXEL_SIZE, TeamId, COLORS, FACTORY_STATS } from '../constants';
import { Headquarters } from '../entity/Headquarters';
import { Factory } from '../entity/Factory';

export class BuildingRenderer {
  renderHQ(ctx: CanvasRenderingContext2D, hq: Headquarters): void {
    const px = hq.gridX * CELL_PIXEL_SIZE;
    const py = hq.gridY * CELL_PIXEL_SIZE;
    const size = CELL_PIXEL_SIZE;

    // 本拠地: 大きめの四角 + 王冠マーク
    ctx.fillStyle = hq.team === TeamId.Player ? COLORS.playerHQ : COLORS.enemyHQ;
    ctx.fillRect(px + 1, py + 1, size - 2, size - 2);

    // 外枠
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, size - 2, size - 2);

    // 王冠アイコン（簡易的に三角形）
    const cx = px + size / 2;
    const cy = py + size / 2;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy + 3);
    ctx.lineTo(cx - 3, cy - 2);
    ctx.lineTo(cx, cy + 1);
    ctx.lineTo(cx + 3, cy - 2);
    ctx.lineTo(cx + 4, cy + 3);
    ctx.closePath();
    ctx.fill();

    // HPバー
    this.drawHPBar(ctx, px, py - 4, size, hq.hp, hq.maxHp);
  }

  renderFactories(ctx: CanvasRenderingContext2D, factories: Factory[]): void {
    for (const factory of factories) {
      if (!factory.isAlive()) continue;
      this.renderFactory(ctx, factory);
    }
  }

  private renderFactory(ctx: CanvasRenderingContext2D, factory: Factory): void {
    const areaSize = FACTORY_STATS.requiredAreaSize;
    const px = factory.gridX * CELL_PIXEL_SIZE;
    const py = factory.gridY * CELL_PIXEL_SIZE;
    const totalSize = areaSize * CELL_PIXEL_SIZE;

    if (factory.isConstructing) {
      // 建設中: 点線枠 + 進行度バー
      ctx.strokeStyle = COLORS.factoryConstructing;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(px + 2, py + 2, totalSize - 4, totalSize - 4);
      ctx.setLineDash([]);

      // 建設進行度バー
      const progress = 1 - factory.constructionTimer / FACTORY_STATS.buildTime;
      const barW = totalSize - 8;
      const barH = 4;
      const barX = px + 4;
      const barY = py + totalSize / 2;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#ffdd44';
      ctx.fillRect(barX, barY, barW * progress, barH);
    } else {
      // 完成済み: 実線枠 + 工場アイコン
      ctx.fillStyle = factory.team === TeamId.Player
        ? COLORS.playerFactory
        : COLORS.enemyFactory;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(px + 2, py + 2, totalSize - 4, totalSize - 4);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = factory.team === TeamId.Player
        ? COLORS.playerFactory
        : COLORS.enemyFactory;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, totalSize - 4, totalSize - 4);

      // 工場アイコン（歯車的な四角）
      const iconCx = px + totalSize / 2;
      const iconCy = py + totalSize / 2;
      ctx.fillStyle = factory.team === TeamId.Player
        ? COLORS.playerFactory
        : COLORS.enemyFactory;
      ctx.fillRect(iconCx - 6, iconCy - 6, 12, 12);
      ctx.fillStyle = '#fff';
      ctx.fillRect(iconCx - 3, iconCy - 3, 6, 6);

      // HPバー
      this.drawHPBar(ctx, px, py - 4, totalSize, factory.hp, factory.maxHp);
    }
  }

  private drawHPBar(
    ctx: CanvasRenderingContext2D,
    x: number, y: number, width: number,
    hp: number, maxHp: number,
  ): void {
    if (hp >= maxHp) return;
    const barH = 3;
    const hpRatio = hp / maxHp;
    ctx.fillStyle = COLORS.hpBarBg;
    ctx.fillRect(x, y, width, barH);
    ctx.fillStyle = hpRatio > 0.5 ? COLORS.hpBarGreen : COLORS.hpBarRed;
    ctx.fillRect(x, y, width * hpRatio, barH);
  }
}
