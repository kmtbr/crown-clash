import { TeamId, HQ_STATS } from '../constants';
import { Building } from './Building';

let nextHQId = 1000;

export class Headquarters extends Building {
  defenseReduction: number;
  strengthened = false; // 本拠地強化済みフラグ

  constructor(team: TeamId, gridX: number, gridY: number) {
    super(nextHQId++, team, gridX, gridY, HQ_STATS.hp);
    this.defenseReduction = HQ_STATS.defenseReduction;
  }

  /** 防御力を考慮したダメージ適用 */
  takeDamage(amount: number): boolean {
    const reduced = amount * (1 - this.defenseReduction);
    this.hp -= reduced;
    if (this.hp <= 0) {
      this.hp = 0;
      return true;
    }
    return false;
  }
}
