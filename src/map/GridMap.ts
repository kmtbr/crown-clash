import { GRID_SIZE, Terrain, TeamId } from '../constants';

export interface Cell {
  terrain: Terrain;
  owner: TeamId;
}

export class GridMap {
  readonly width: number;
  readonly height: number;
  private cells: Cell[][];

  constructor() {
    this.width = GRID_SIZE;
    this.height = GRID_SIZE;
    this.cells = [];
    for (let y = 0; y < this.height; y++) {
      this.cells[y] = [];
      for (let x = 0; x < this.width; x++) {
        this.cells[y][x] = { terrain: Terrain.Plain, owner: TeamId.Neutral };
      }
    }
  }

  isInBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  getCell(x: number, y: number): Cell | null {
    if (!this.isInBounds(x, y)) return null;
    return this.cells[y][x];
  }

  setTerrain(x: number, y: number, terrain: Terrain): void {
    if (this.isInBounds(x, y)) {
      this.cells[y][x].terrain = terrain;
    }
  }

  setOwner(x: number, y: number, owner: TeamId): void {
    if (this.isInBounds(x, y)) {
      this.cells[y][x].owner = owner;
    }
  }

  isPassable(x: number, y: number): boolean {
    if (!this.isInBounds(x, y)) return false;
    const t = this.cells[y][x].terrain;
    return t !== Terrain.Mountain && t !== Terrain.River;
  }

  getNeighbors(x: number, y: number): { x: number; y: number }[] {
    const dirs = [
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
    ];
    const result: { x: number; y: number }[] = [];
    for (const d of dirs) {
      const nx = x + d.x;
      const ny = y + d.y;
      if (this.isInBounds(nx, ny)) {
        result.push({ x: nx, y: ny });
      }
    }
    return result;
  }

  countTerritory(team: TeamId): number {
    let count = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.cells[y][x].owner === team) count++;
      }
    }
    return count;
  }

  countPassableCells(): number {
    let count = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const t = this.cells[y][x].terrain;
        if (t !== Terrain.Mountain && t !== Terrain.River) count++;
      }
    }
    return count;
  }
}
