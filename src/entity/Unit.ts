import { TeamId, UnitState, UNIT_STATS } from '../constants';

let nextUnitId = 1;

export class Unit {
  readonly id: number;
  team: TeamId;
  gridX: number;
  gridY: number;
  worldX: number; // スムーズ移動用（float）
  worldY: number;
  hp: number;
  maxHp: number;
  attack: number;
  moveSpeed: number;
  state: UnitState;
  currentPath: { x: number; y: number }[];
  targetGridX: number | null;
  targetGridY: number | null;
  attackCooldown: number;
  paintCooldown: number;

  constructor(team: TeamId, gridX: number, gridY: number) {
    this.id = nextUnitId++;
    this.team = team;
    this.gridX = gridX;
    this.gridY = gridY;
    this.worldX = gridX;
    this.worldY = gridY;
    this.hp = UNIT_STATS.hp;
    this.maxHp = UNIT_STATS.hp;
    this.attack = UNIT_STATS.attack;
    this.moveSpeed = UNIT_STATS.moveSpeed;
    this.state = UnitState.Idle;
    this.currentPath = [];
    this.targetGridX = null;
    this.targetGridY = null;
    this.attackCooldown = 0;
    this.paintCooldown = 0;
  }

  isAlive(): boolean {
    return this.hp > 0;
  }

  takeDamage(amount: number): boolean {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.hp = 0;
      return true; // 撃破
    }
    return false;
  }

  setTarget(x: number, y: number): void {
    this.targetGridX = x;
    this.targetGridY = y;
  }

  clearTarget(): void {
    this.targetGridX = null;
    this.targetGridY = null;
    this.currentPath = [];
  }
}

export function resetUnitIdCounter(): void {
  nextUnitId = 1;
}
