import { GAME_DURATION, TeamId } from '../constants';
import type { Player } from '../player/Player';
import type { GridMap } from '../map/GridMap';

export class UIRenderer {
  private timerEl: HTMLElement;
  private powerInfoEl: HTMLElement;
  private territoryInfoEl: HTMLElement;
  private buildBtnEl: HTMLElement;

  constructor() {
    this.timerEl = document.getElementById('timer')!;
    this.powerInfoEl = document.getElementById('power-info')!;
    this.territoryInfoEl = document.getElementById('territory-info')!;
    this.buildBtnEl = document.getElementById('build-btn')!;
  }

  update(
    elapsedTime: number,
    player: Player,
    _enemy: Player,
    map: GridMap,
  ): void {
    // タイマー
    const remaining = Math.max(0, GAME_DURATION - elapsedTime);
    const min = Math.floor(remaining / 60);
    const sec = Math.floor(remaining % 60);
    this.timerEl.textContent = `${min}:${sec.toString().padStart(2, '0')}`;

    // タイマー色（残り30秒で赤）
    this.timerEl.style.color = remaining <= 30 ? '#ff4444' : '#ffd700';

    // 電力情報
    const totalGen = player.getTotalPowerGen();
    const storageRate = player.powerAllocation;
    const productionRate = 1 - storageRate;
    this.powerInfoEl.textContent =
      `${Math.floor(player.energy)}E / 3000E | ${totalGen.toFixed(1)}E/s` +
      ` (蓄${Math.floor(storageRate * 100)}% 産${Math.floor(productionRate * 100)}%)`;

    // 領土情報
    const passable = map.countPassableCells();
    const playerT = map.countTerritory(TeamId.Player);
    const enemyT = map.countTerritory(TeamId.Enemy);
    const playerPct = passable > 0 ? Math.floor((playerT / passable) * 100) : 0;
    const enemyPct = passable > 0 ? Math.floor((enemyT / passable) * 100) : 0;
    this.territoryInfoEl.textContent = `領土: 🔵${playerPct}% - 🔴${enemyPct}%`;

    // 工場建設ボタン
    const cost = player.getNextFactoryCost();
    const canBuild = player.energy >= cost;
    this.buildBtnEl.textContent = `🏭工場建設 (${cost}E)`;
    if (canBuild) {
      this.buildBtnEl.classList.remove('disabled');
    } else {
      this.buildBtnEl.classList.add('disabled');
    }
  }
}
