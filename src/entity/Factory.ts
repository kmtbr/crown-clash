import { TeamId, FACTORY_STATS } from '../constants';
import { Building } from './Building';

let nextFactoryId = 2000;

export class Factory extends Building {
  productionTimer: number;
  isConstructing: boolean;
  constructionTimer: number;

  constructor(team: TeamId, gridX: number, gridY: number) {
    super(nextFactoryId++, team, gridX, gridY, FACTORY_STATS.hp);
    this.productionTimer = 0;
    this.isConstructing = true;
    this.constructionTimer = FACTORY_STATS.buildTime;
  }

  /** 工場が占有する4x4グリッド座標の一覧 */
  getOccupiedCells(): { x: number; y: number }[] {
    const cells: { x: number; y: number }[] = [];
    const size = FACTORY_STATS.requiredAreaSize;
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        cells.push({ x: this.gridX + dx, y: this.gridY + dy });
      }
    }
    return cells;
  }

  /** 建設タイマーを進める。完成したらtrueを返す */
  updateConstruction(dt: number): boolean {
    if (!this.isConstructing) return false;
    this.constructionTimer -= dt;
    if (this.constructionTimer <= 0) {
      this.constructionTimer = 0;
      this.isConstructing = false;
      return true; // 建設完了
    }
    return false;
  }
}

export function resetFactoryIdCounter(): void {
  nextFactoryId = 2000;
}
