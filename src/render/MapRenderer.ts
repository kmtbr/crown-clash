import { CELL_PIXEL_SIZE, Terrain, TeamId, COLORS } from '../constants';
import { GridMap } from '../map/GridMap';

export class MapRenderer {
  render(ctx: CanvasRenderingContext2D, map: GridMap): void {
    const gw = map.width;
    const gh = map.height;

    // 地形の描画
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const cell = map.getCell(x, y);
        if (!cell) continue;

        const px = x * CELL_PIXEL_SIZE;
        const py = y * CELL_PIXEL_SIZE;

        // 地形色
        ctx.fillStyle = this.getTerrainColor(cell.terrain);
        ctx.fillRect(px, py, CELL_PIXEL_SIZE, CELL_PIXEL_SIZE);

        // 領土オーバーレイ
        if (cell.owner !== TeamId.Neutral) {
          ctx.fillStyle = cell.owner === TeamId.Player
            ? COLORS.playerTerritory
            : COLORS.enemyTerritory;
          ctx.fillRect(px, py, CELL_PIXEL_SIZE, CELL_PIXEL_SIZE);
        }
      }
    }

    // グリッド線
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 0.5;
    for (let y = 0; y <= gh; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_PIXEL_SIZE);
      ctx.lineTo(gw * CELL_PIXEL_SIZE, y * CELL_PIXEL_SIZE);
      ctx.stroke();
    }
    for (let x = 0; x <= gw; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_PIXEL_SIZE, 0);
      ctx.lineTo(x * CELL_PIXEL_SIZE, gh * CELL_PIXEL_SIZE);
      ctx.stroke();
    }
  }

  private getTerrainColor(terrain: Terrain): string {
    switch (terrain) {
      case Terrain.Plain: return COLORS.plain;
      case Terrain.Forest: return COLORS.forest;
      case Terrain.Mountain: return COLORS.mountain;
      case Terrain.River: return COLORS.river;
      default: return COLORS.plain;
    }
  }
}
