import { POWER_STATS } from '../constants';
import type { Player } from '../player/Player';

export class PowerSystem {
  update(dt: number, player: Player): void {
    const totalGen = player.getTotalPowerGen();
    const storageRate = player.powerAllocation; // 蓄電に回す割合

    // 蓄電量を増加
    const gained = totalGen * storageRate * dt;
    player.energy = Math.min(player.energy + gained, POWER_STATS.maxStorage);
  }
}
