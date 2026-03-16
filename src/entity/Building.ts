import { TeamId } from '../constants';

export abstract class Building {
  readonly id: number;
  team: TeamId;
  gridX: number;
  gridY: number;
  hp: number;
  maxHp: number;

  constructor(id: number, team: TeamId, gridX: number, gridY: number, maxHp: number) {
    this.id = id;
    this.team = team;
    this.gridX = gridX;
    this.gridY = gridY;
    this.hp = maxHp;
    this.maxHp = maxHp;
  }

  isAlive(): boolean {
    return this.hp > 0;
  }

  takeDamage(amount: number): boolean {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.hp = 0;
      return true;
    }
    return false;
  }
}
