import { TeamId, GlobalCommand, POWER_STATS, HQ_STATS, FACTORY_STATS } from '../constants';
import { Headquarters } from '../entity/Headquarters';
import { Factory } from '../entity/Factory';

export class Player {
  readonly team: TeamId;
  readonly isHuman: boolean;
  energy: number;
  powerAllocation: number; // 0.0(全部生産) 〜 1.0(全部蓄電)
  globalCommand: GlobalCommand;
  headquarters: Headquarters;
  factories: Factory[];

  constructor(team: TeamId, isHuman: boolean, hq: Headquarters) {
    this.team = team;
    this.isHuman = isHuman;
    this.energy = POWER_STATS.initialStorage;
    this.powerAllocation = 0.5; // デフォルト: 50/50
    this.globalCommand = GlobalCommand.FreeAction;
    this.headquarters = hq;
    this.factories = [];
  }

  /** 合計発電量（E/秒）= 本拠地 + 全工場 */
  getTotalPowerGen(): number {
    let gen = HQ_STATS.basePowerGen;
    for (const f of this.factories) {
      if (!f.isConstructing && f.isAlive()) {
        gen += FACTORY_STATS.powerGen;
      }
    }
    return gen;
  }

  /** 次の工場建設コスト（逓増） */
  getNextFactoryCost(): number {
    const count = this.factories.length;
    return Math.ceil(FACTORY_STATS.baseCost * Math.pow(FACTORY_STATS.costMultiplier, count));
  }

  /** 生産速度の倍率（0.0 〜 1.0）。powerAllocationの逆 */
  getProductionRate(): number {
    return 1 - this.powerAllocation;
  }

  /** 稼働中の工場数 */
  getActiveFactoryCount(): number {
    return this.factories.filter(f => !f.isConstructing && f.isAlive()).length;
  }

  addFactory(factory: Factory): void {
    this.factories.push(factory);
  }

  removeFactory(factory: Factory): void {
    const idx = this.factories.indexOf(factory);
    if (idx >= 0) this.factories.splice(idx, 1);
  }
}
