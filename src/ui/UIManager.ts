import { GlobalCommand } from '../constants';
import type { Player } from '../player/Player';

export class UIManager {
  private commandBtns: HTMLButtonElement[];
  private powerSlider: HTMLInputElement;
  private buildBtn: HTMLElement;
  private onBuildFactory: (() => void) | null = null;

  constructor(player: Player) {
    // 全体命令ボタン
    this.commandBtns = Array.from(document.querySelectorAll('.command-btn')) as HTMLButtonElement[];
    for (const btn of this.commandBtns) {
      btn.addEventListener('click', () => {
        const cmd = parseInt(btn.dataset.command ?? '0', 10) as GlobalCommand;
        player.globalCommand = cmd;
        this.updateCommandButtons(cmd);
      });
    }

    // 電力スライダー
    this.powerSlider = document.getElementById('power-slider') as HTMLInputElement;
    this.powerSlider.addEventListener('input', () => {
      // スライダーは左=蓄電、右=生産
      // value 0 = 蓄電100%, value 100 = 生産100%
      const val = parseInt(this.powerSlider.value, 10);
      player.powerAllocation = 1 - val / 100;
    });

    // 工場建設ボタン
    this.buildBtn = document.getElementById('build-btn')!;
    this.buildBtn.addEventListener('click', () => {
      if (this.onBuildFactory) {
        this.onBuildFactory();
      }
    });

    this.updateCommandButtons(player.globalCommand);
  }

  setOnBuildFactory(callback: () => void): void {
    this.onBuildFactory = callback;
  }

  private updateCommandButtons(activeCommand: GlobalCommand): void {
    for (const btn of this.commandBtns) {
      const cmd = parseInt(btn.dataset.command ?? '0', 10);
      if (cmd === activeCommand) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    }
  }
}
