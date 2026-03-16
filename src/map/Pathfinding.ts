import { GridMap } from './GridMap';

interface Node {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

export class Pathfinding {
  /**
   * A*パスファインディング。
   * 移動不可セル（山岳、河川）を避けて最短経路を返す。
   * 経路が見つからない場合は空配列を返す。
   */
  static findPath(
    map: GridMap,
    startX: number,
    startY: number,
    goalX: number,
    goalY: number,
  ): { x: number; y: number }[] {
    if (startX === goalX && startY === goalY) return [];
    if (!map.isInBounds(goalX, goalY)) return [];

    // ゴールが通行不可の場合は隣接する通行可能なセルを探す
    let actualGoalX = goalX;
    let actualGoalY = goalY;
    if (!map.isPassable(goalX, goalY)) {
      const neighbors = map.getNeighbors(goalX, goalY);
      let bestDist = Infinity;
      let found = false;
      for (const n of neighbors) {
        if (map.isPassable(n.x, n.y)) {
          const d = Math.abs(n.x - startX) + Math.abs(n.y - startY);
          if (d < bestDist) {
            bestDist = d;
            actualGoalX = n.x;
            actualGoalY = n.y;
            found = true;
          }
        }
      }
      if (!found) return [];
    }

    const openSet: Node[] = [];
    const closedSet = new Set<string>();

    const startNode: Node = {
      x: startX,
      y: startY,
      g: 0,
      h: Pathfinding.heuristic(startX, startY, actualGoalX, actualGoalY),
      f: 0,
      parent: null,
    };
    startNode.f = startNode.g + startNode.h;
    openSet.push(startNode);

    const maxIterations = 2000;
    let iterations = 0;

    while (openSet.length > 0 && iterations < maxIterations) {
      iterations++;

      // f値が最小のノードを取得
      let bestIdx = 0;
      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].f < openSet[bestIdx].f) bestIdx = i;
      }
      const current = openSet[bestIdx];
      openSet.splice(bestIdx, 1);

      if (current.x === actualGoalX && current.y === actualGoalY) {
        return Pathfinding.reconstructPath(current);
      }

      closedSet.add(`${current.x},${current.y}`);

      for (const neighbor of map.getNeighbors(current.x, current.y)) {
        if (closedSet.has(`${neighbor.x},${neighbor.y}`)) continue;
        if (!map.isPassable(neighbor.x, neighbor.y)) continue;

        const g = current.g + 1;
        const h = Pathfinding.heuristic(neighbor.x, neighbor.y, actualGoalX, actualGoalY);
        const f = g + h;

        const existing = openSet.find(n => n.x === neighbor.x && n.y === neighbor.y);
        if (existing) {
          if (g < existing.g) {
            existing.g = g;
            existing.f = f;
            existing.parent = current;
          }
        } else {
          openSet.push({
            x: neighbor.x,
            y: neighbor.y,
            g,
            h,
            f,
            parent: current,
          });
        }
      }
    }

    return []; // パスが見つからなかった
  }

  private static heuristic(ax: number, ay: number, bx: number, by: number): number {
    return Math.abs(ax - bx) + Math.abs(ay - by); // マンハッタン距離
  }

  private static reconstructPath(node: Node): { x: number; y: number }[] {
    const path: { x: number; y: number }[] = [];
    let current: Node | null = node;
    while (current && current.parent) {
      path.unshift({ x: current.x, y: current.y });
      current = current.parent;
    }
    return path;
  }
}
