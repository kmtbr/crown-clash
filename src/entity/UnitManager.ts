import { TeamId } from '../constants';
import { Unit } from './Unit';

export class UnitManager {
  private units: Unit[] = [];

  add(unit: Unit): void {
    this.units.push(unit);
  }

  remove(unit: Unit): void {
    const idx = this.units.indexOf(unit);
    if (idx >= 0) this.units.splice(idx, 1);
  }

  removeDestroyed(): Unit[] {
    const destroyed: Unit[] = [];
    this.units = this.units.filter(u => {
      if (!u.isAlive()) {
        destroyed.push(u);
        return false;
      }
      return true;
    });
    return destroyed;
  }

  getAll(): Unit[] {
    return this.units;
  }

  getByTeam(team: TeamId): Unit[] {
    return this.units.filter(u => u.team === team);
  }

  getAt(gridX: number, gridY: number): Unit[] {
    return this.units.filter(u => u.gridX === gridX && u.gridY === gridY && u.isAlive());
  }

  getAdjacentEnemies(unit: Unit): Unit[] {
    return this.units.filter(u =>
      u.isAlive() &&
      u.team !== unit.team &&
      Math.abs(u.gridX - unit.gridX) + Math.abs(u.gridY - unit.gridY) === 1
    );
  }

  countByTeam(team: TeamId): number {
    return this.units.filter(u => u.team === team && u.isAlive()).length;
  }

  clear(): void {
    this.units = [];
  }
}
