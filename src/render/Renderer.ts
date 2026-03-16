import { Camera } from './Camera';
import { MapRenderer } from './MapRenderer';
import { UnitRenderer } from './UnitRenderer';
import { BuildingRenderer } from './BuildingRenderer';
import { UIRenderer } from './UIRenderer';
import type { GridMap } from '../map/GridMap';
import type { Unit } from '../entity/Unit';
import type { Headquarters } from '../entity/Headquarters';
import type { Factory } from '../entity/Factory';
import type { Player } from '../player/Player';

export class Renderer {
  private canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly camera: Camera;
  private mapRenderer: MapRenderer;
  private unitRenderer: UnitRenderer;
  private buildingRenderer: BuildingRenderer;
  private uiRenderer: UIRenderer;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.camera = new Camera(canvas.width, canvas.height);
    this.mapRenderer = new MapRenderer();
    this.unitRenderer = new UnitRenderer();
    this.buildingRenderer = new BuildingRenderer();
    this.uiRenderer = new UIRenderer();
  }

  render(
    map: GridMap,
    units: Unit[],
    playerHQ: Headquarters,
    enemyHQ: Headquarters,
    playerFactories: Factory[],
    enemyFactories: Factory[],
    elapsedTime: number,
    player: Player,
    enemy: Player,
  ): void {
    const { ctx, camera, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    // クリア
    ctx.clearRect(0, 0, w, h);

    // カメラ変換適用
    camera.applyTransform(ctx);

    // マップ描画
    this.mapRenderer.render(ctx, map);

    // 建物描画
    this.buildingRenderer.renderHQ(ctx, playerHQ);
    this.buildingRenderer.renderHQ(ctx, enemyHQ);
    this.buildingRenderer.renderFactories(ctx, playerFactories);
    this.buildingRenderer.renderFactories(ctx, enemyFactories);

    // ユニット描画
    this.unitRenderer.render(ctx, units);

    // カメラ変換リセット
    camera.resetTransform(ctx);

    // HUD更新
    this.uiRenderer.update(elapsedTime, player, enemy, map);
  }
}
