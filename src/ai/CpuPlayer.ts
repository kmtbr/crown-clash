import { GlobalCommand, GAME_DURATION } from '../constants';
import type { Player } from '../player/Player';
import type { GridMap } from '../map/GridMap';
import type { Factory } from '../entity/Factory';
import { ConstructionSystem } from '../system/ConstructionSystem';

export class CpuPlayer {
  private decisionTimer = 0;
  private decisionInterval = 1; // 1秒ごとに意思決定

  update(
    dt: number,
    cpuPlayer: Player,
    humanPlayer: Player,
    map: GridMap,
    elapsedTime: number,
    constructionSystem: ConstructionSystem,
  ): void {
    this.decisionTimer += dt;
    if (this.decisionTimer < this.decisionInterval) return;
    this.decisionTimer -= this.decisionInterval;

    // 電力配分の決定
    cpuPlayer.powerAllocation = this.evaluatePowerAllocation(cpuPlayer, elapsedTime);

    // 全体命令の決定
    cpuPlayer.globalCommand = this.evaluateCommand(cpuPlayer, humanPlayer, elapsedTime);

    // 工場建設の試み
    this.tryBuildFactory(cpuPlayer, map, constructionSystem, humanPlayer);
  }

  private evaluatePowerAllocation(player: Player, elapsedTime: number): number {
    const phase = elapsedTime / GAME_DURATION; // 0.0〜1.0

    // 工場がない場合は蓄電優先（最初の工場を建てるため）
    if (player.getActiveFactoryCount() === 0 && player.energy < player.getNextFactoryCost()) {
      return 0.8; // 蓄電80%
    }

    // フェーズに応じた配分
    if (phase < 0.2) {
      return 0.6; // 序盤: 蓄電60%（工場建設に備える）
    } else if (phase < 0.5) {
      return 0.4; // 中盤前半: やや蓄電寄り
    } else if (phase < 0.7) {
      return 0.3; // 中盤後半: 生産寄りに切り替え
    } else {
      return 0.2; // 終盤: 生産重視で物量勝負
    }
  }

  private evaluateCommand(
    cpuPlayer: Player,
    humanPlayer: Player,
    elapsedTime: number,
  ): GlobalCommand {
    const phase = elapsedTime / GAME_DURATION;
    const myFactories = cpuPlayer.getActiveFactoryCount();
    const enemyFactories = humanPlayer.getActiveFactoryCount();

    // 序盤は自由行動（領土拡張）
    if (phase < 0.15) {
      return GlobalCommand.FreeAction;
    }

    // 工場数で優勢なら攻撃
    if (myFactories > enemyFactories + 1) {
      return GlobalCommand.AllAttack;
    }

    // 工場数で劣勢なら破壊工作
    if (myFactories < enemyFactories) {
      return GlobalCommand.Sabotage;
    }

    // 終盤は全軍突撃
    if (phase > 0.7) {
      return GlobalCommand.AllAttack;
    }

    // それ以外は自由行動
    return GlobalCommand.FreeAction;
  }

  private tryBuildFactory(
    cpuPlayer: Player,
    map: GridMap,
    constructionSystem: ConstructionSystem,
    humanPlayer: Player,
  ): void {
    const cost = cpuPlayer.getNextFactoryCost();
    if (cpuPlayer.energy < cost) return;

    // 全工場のリスト
    const allFactories: Factory[] = [
      ...cpuPlayer.factories,
      ...humanPlayer.factories,
    ];

    constructionSystem.tryBuildFactory(cpuPlayer, map, allFactories);
  }
}
