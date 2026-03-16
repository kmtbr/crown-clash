import { CELL_PIXEL_SIZE, GRID_SIZE } from '../constants';

export class Camera {
  x = 0;
  y = 0;
  zoom = 1;
  private minZoom = 0.3;
  private maxZoom = 4;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.fitToMap(canvasWidth, canvasHeight);
  }

  /** マップ全体が見えるようにズームと位置を調整 */
  fitToMap(canvasWidth: number, canvasHeight: number): void {
    const mapPixelWidth = GRID_SIZE * CELL_PIXEL_SIZE;
    const mapPixelHeight = GRID_SIZE * CELL_PIXEL_SIZE;
    const padding = 20;

    // マップが画面に収まるようにズームを計算
    const zoomX = canvasWidth / (mapPixelWidth + padding * 2);
    const zoomY = canvasHeight / (mapPixelHeight + padding * 2);
    this.zoom = Math.min(zoomX, zoomY);

    // マップを中央に配置
    this.x = (mapPixelWidth - canvasWidth / this.zoom) / 2;
    this.y = (mapPixelHeight - canvasHeight / this.zoom) / 2;
  }

  applyTransform(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  resetTransform(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  pan(dx: number, dy: number): void {
    this.x -= dx / this.zoom;
    this.y -= dy / this.zoom;
    this.clamp();
  }

  zoomAt(factor: number, screenX: number, screenY: number): void {
    const oldZoom = this.zoom;
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * factor));
    // ズーム時にマウス位置を中心に拡縮
    this.x += screenX / oldZoom - screenX / this.zoom;
    this.y += screenY / oldZoom - screenY / this.zoom;
    this.clamp();
  }

  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: screenX / this.zoom + this.x,
      y: screenY / this.zoom + this.y,
    };
  }

  screenToGrid(screenX: number, screenY: number): { x: number; y: number } {
    const world = this.screenToWorld(screenX, screenY);
    return {
      x: Math.floor(world.x / CELL_PIXEL_SIZE),
      y: Math.floor(world.y / CELL_PIXEL_SIZE),
    };
  }

  private clamp(): void {
    const mapW = GRID_SIZE * CELL_PIXEL_SIZE;
    const mapH = GRID_SIZE * CELL_PIXEL_SIZE;
    const margin = 200;
    this.x = Math.max(-margin, Math.min(mapW - margin, this.x));
    this.y = Math.max(-margin, Math.min(mapH - margin, this.y));
  }
}
