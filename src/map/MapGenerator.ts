import { GRID_SIZE, Terrain, TeamId, INITIAL_CONDITIONS } from '../constants';
import { GridMap } from './GridMap';

/**
 * 点対称の固定マップを生成する。
 * 座標は比率ベースで定義し、GRID_SIZEに応じてスケーリングする。
 */
export class MapGenerator {
  /** 40基準の座標を現在のGRID_SIZEにスケーリング */
  private static scale(v: number): number {
    return Math.round(v * GRID_SIZE / 40);
  }

  static generate(): GridMap {
    const map = new GridMap();
    const S = GRID_SIZE;

    // 半分だけ地形を配置し、点対称にコピーする
    const halfData = MapGenerator.createHalfTerrain();

    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (y > x || (y === x && y < S / 2)) {
          const terrain = halfData[y][x];
          map.setTerrain(x, y, terrain);
          // 点対称位置
          map.setTerrain(S - 1 - x, S - 1 - y, terrain);
        }
      }
    }

    // 本拠地周囲の初期領土を設定
    const hqPlayer = MapGenerator.playerHQPos;
    const hqEnemy = MapGenerator.enemyHQPos;

    MapGenerator.setInitialTerritory(map, hqPlayer.x, hqPlayer.y, TeamId.Player);
    MapGenerator.setInitialTerritory(map, hqEnemy.x, hqEnemy.y, TeamId.Enemy);

    // 本拠地周囲は必ず平地にする
    const clearRadius = GRID_SIZE <= 25 ? 2 : 3;
    MapGenerator.ensurePlainAround(map, hqPlayer.x, hqPlayer.y, clearRadius);
    MapGenerator.ensurePlainAround(map, hqEnemy.x, hqEnemy.y, clearRadius);

    return map;
  }

  private static createHalfTerrain(): Terrain[][] {
    const S = GRID_SIZE;
    const data: Terrain[][] = [];
    for (let y = 0; y < S; y++) {
      data[y] = [];
      for (let x = 0; x < S; x++) {
        data[y][x] = Terrain.Plain;
      }
    }

    const s = MapGenerator.scale.bind(MapGenerator);

    // 山岳: マップ中央付近に配置（自然の壁）
    const mountains = [
      // 中央の山脈
      { x: s(18), y: s(18) }, { x: s(19), y: s(18) }, { x: s(20), y: s(18) }, { x: s(21), y: s(18) },
      { x: s(18), y: s(19) }, { x: s(21), y: s(19) },
      { x: s(18), y: s(20) }, { x: s(21), y: s(20) },
      { x: s(18), y: s(21) }, { x: s(19), y: s(21) }, { x: s(20), y: s(21) }, { x: s(21), y: s(21) },
      // 左下の小山
      { x: s(8), y: s(30) }, { x: s(9), y: s(30) }, { x: s(8), y: s(31) }, { x: s(9), y: s(31) },
      // 散在する岩
      { x: s(12), y: s(25) }, { x: s(15), y: s(35) }, { x: s(5), y: s(22) },
    ];

    for (const m of mountains) {
      if (m.x < S && m.y < S && (m.y > m.x || m.y === m.x)) {
        data[m.y][m.x] = Terrain.Mountain;
      }
    }

    // 河川: 斜めに流れる川
    const riverLen1 = Math.round(12 * S / 40);
    for (let i = 0; i < riverLen1; i++) {
      const rx = s(10) + i;
      const ry = s(28) + Math.floor(i / 3);
      if (ry < S && rx < S && ry > rx) {
        data[ry][rx] = Terrain.River;
      }
    }
    // もう一本小さい川
    const riverLen2 = Math.round(6 * S / 40);
    for (let i = 0; i < riverLen2; i++) {
      const rx = s(25) + i;
      const ry = s(30) + i;
      if (ry < S && rx < S && ry > rx) {
        data[ry][rx] = Terrain.River;
      }
    }

    // 森林: 散在する森
    const forests = [
      { x: s(5), y: s(25) }, { x: s(6), y: s(25) }, { x: s(5), y: s(26) }, { x: s(6), y: s(26) }, { x: s(7), y: s(26) },
      { x: s(14), y: s(32) }, { x: s(15), y: s(32) }, { x: s(14), y: s(33) }, { x: s(15), y: s(33) }, { x: s(16), y: s(33) },
      { x: s(3), y: s(30) }, { x: s(4), y: s(30) }, { x: s(3), y: s(31) },
      { x: s(20), y: s(35) }, { x: s(21), y: s(35) }, { x: s(20), y: s(36) }, { x: s(21), y: s(36) },
      { x: s(10), y: s(20) }, { x: s(11), y: s(20) }, { x: s(10), y: s(21) },
      { x: s(7), y: s(35) }, { x: s(8), y: s(35) }, { x: s(7), y: s(36) },
    ];

    for (const f of forests) {
      if (f.y > f.x && f.y < S && f.x < S) {
        data[f.y][f.x] = Terrain.Forest;
      }
    }

    return data;
  }

  private static setInitialTerritory(
    map: GridMap,
    cx: number,
    cy: number,
    team: TeamId,
  ): void {
    const r = INITIAL_CONDITIONS.territoryRadius;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (map.isInBounds(x, y)) {
          map.setOwner(x, y, team);
        }
      }
    }
  }

  private static ensurePlainAround(
    map: GridMap,
    cx: number,
    cy: number,
    radius: number,
  ): void {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (map.isInBounds(x, y)) {
          map.setTerrain(x, y, Terrain.Plain);
        }
      }
    }
  }

  /** プレイヤー本拠地の座標 */
  static get playerHQPos() {
    return { x: MapGenerator.scale(2), y: GRID_SIZE - 1 - MapGenerator.scale(2) };
  }

  /** 敵本拠地の座標 */
  static get enemyHQPos() {
    return { x: GRID_SIZE - 1 - MapGenerator.scale(2), y: MapGenerator.scale(2) };
  }
}
