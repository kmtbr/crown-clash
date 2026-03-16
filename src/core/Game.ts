import {
  GAME_DURATION, MAX_DELTA_TIME, TeamId, INITIAL_CONDITIONS,
  GRID_SIZE,
} from '../constants';
import { createInitialGameState } from './GameState';
import type { GameState } from './GameState';
import { MapGenerator } from '../map/MapGenerator';
import { Renderer } from '../render/Renderer';
import { InputHandler } from '../ui/InputHandler';
import { UIManager } from '../ui/UIManager';
import { UnitManager } from '../entity/UnitManager';
import { Unit, resetUnitIdCounter } from '../entity/Unit';
import { Headquarters } from '../entity/Headquarters';
import { resetFactoryIdCounter } from '../entity/Factory';
import { Player } from '../player/Player';
import { PowerSystem } from '../system/PowerSystem';
import { ProductionSystem } from '../system/ProductionSystem';
import { MovementSystem } from '../system/MovementSystem';
import { TerritorySystem } from '../system/TerritorySystem';
import { CombatSystem } from '../system/CombatSystem';
import { ConstructionSystem } from '../system/ConstructionSystem';
import { UnitAI } from '../ai/UnitAI';
import { CpuPlayer as CpuPlayerAI } from '../ai/CpuPlayer';
import { Territory } from '../map/Territory';

export class Game {
  private state!: GameState;
  private renderer: Renderer;
  // InputHandler registers event listeners on the canvas (side-effect only)
  // @ts-expect-error Field is assigned but only used for its side effects
  private inputHandler: InputHandler;
  private uiManager!: UIManager;
  private lastTimestamp = 0;
  private animFrameId = 0;
  private destroyed = false;

  // Systems
  private powerSystem = new PowerSystem();
  private productionSystem = new ProductionSystem();
  private movementSystem = new MovementSystem();
  private territorySystem = new TerritorySystem();
  private combatSystem!: CombatSystem;
  private constructionSystem = new ConstructionSystem();
  private unitAI = new UnitAI();
  private cpuPlayerAI = new CpuPlayerAI();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas);
    this.inputHandler = new InputHandler(canvas, this.renderer.camera);
    this.init();
  }

  private init(): void {
    resetUnitIdCounter();
    resetFactoryIdCounter();

    // マップ生成
    const map = MapGenerator.generate();

    // 本拠地の作成
    const pHQPos = MapGenerator.playerHQPos;
    const eHQPos = MapGenerator.enemyHQPos;
    const playerHQ = new Headquarters(TeamId.Player, pHQPos.x, pHQPos.y);
    const enemyHQ = new Headquarters(TeamId.Enemy, eHQPos.x, eHQPos.y);

    // プレイヤーの作成
    const humanPlayer = new Player(TeamId.Player, true, playerHQ);
    const cpuPlayer = new Player(TeamId.Enemy, false, enemyHQ);

    // ユニットマネージャー
    const unitManager = new UnitManager();

    // 初期ユニットの配置
    this.spawnInitialUnits(unitManager, pHQPos, TeamId.Player);
    this.spawnInitialUnits(unitManager, eHQPos, TeamId.Enemy);

    // 戦闘システム（イベントコールバック付き）
    this.combatSystem = new CombatSystem({
      onFactoryDestroyed: (factory, _attacker) => {
        // プレイヤーから工場を除去
        for (const p of this.state.players) {
          if (p.team === factory.team) {
            p.removeFactory(factory);
          }
        }
      },
      onHQDestroyed: (hq) => {
        // 本拠地陥落 → ゲームオーバー
        const winner = hq.team === TeamId.Player ? TeamId.Enemy : TeamId.Player;
        this.endGame(winner);
      },
    });

    // ゲーム状態
    this.state = createInitialGameState([humanPlayer, cpuPlayer], map, unitManager);

    // UIマネージャー
    this.uiManager = new UIManager(humanPlayer);
    this.uiManager.setOnBuildFactory(() => {
      this.handleBuildFactory();
    });

    // ゲームオーバーUIのセットアップ
    const restartBtn = document.getElementById('restart-btn')!;
    restartBtn.addEventListener('click', () => {
      this.restart();
    });

  }

  private spawnInitialUnits(
    unitManager: UnitManager,
    hqPos: { x: number; y: number },
    team: TeamId,
  ): void {
    const offsets = [
      { x: 0, y: -2 }, { x: 2, y: 0 }, { x: 0, y: 2 },
      { x: -2, y: 0 }, { x: 1, y: -1 },
    ];
    for (let i = 0; i < INITIAL_CONDITIONS.unitCount; i++) {
      const offset = offsets[i % offsets.length];
      const x = Math.max(0, Math.min(GRID_SIZE - 1, hqPos.x + offset.x));
      const y = Math.max(0, Math.min(GRID_SIZE - 1, hqPos.y + offset.y));
      const unit = new Unit(team, x, y);
      unitManager.add(unit);
    }
  }

  start(): void {
    this.lastTimestamp = performance.now();
    this.destroyed = false;
    this.animFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.animFrameId);
  }

  private gameLoop(timestamp: number): void {
    if (this.destroyed) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(rawDt, MAX_DELTA_TIME);
    this.lastTimestamp = timestamp;

    if (!this.state.isGameOver && !this.state.isPaused) {
      this.update(dt);
    }

    this.render();

    this.animFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }

  private update(dt: number): void {
    const { state } = this;
    const [human, cpu] = state.players;

    // 時間経過
    state.elapsedTime += dt;

    // CPU AI意思決定
    this.cpuPlayerAI.update(
      dt, cpu, human, state.gridMap, state.elapsedTime,
      this.constructionSystem,
    );

    // ユニットAI（プレイヤー側）
    this.unitAI.update(
      state.unitManager.getByTeam(TeamId.Player),
      human.globalCommand,
      TeamId.Player,
      state.unitManager,
      state.gridMap,
      cpu.headquarters,
      human.factories,
      cpu.factories,
    );

    // ユニットAI（CPU側）
    this.unitAI.update(
      state.unitManager.getByTeam(TeamId.Enemy),
      cpu.globalCommand,
      TeamId.Enemy,
      state.unitManager,
      state.gridMap,
      human.headquarters,
      cpu.factories,
      human.factories,
    );

    // 移動
    this.movementSystem.update(dt, state.unitManager.getAll());

    // 領土塗り
    this.territorySystem.update(dt, state.unitManager.getAll(), state.gridMap);

    // 戦闘
    this.combatSystem.update(dt, state.unitManager, state.players, state.gridMap);

    // 電力
    this.powerSystem.update(dt, human);
    this.powerSystem.update(dt, cpu);

    // 生産
    this.productionSystem.update(dt, human, state.unitManager, state.gridMap);
    this.productionSystem.update(dt, cpu, state.unitManager, state.gridMap);

    // 建設
    this.constructionSystem.updateConstruction(dt, state.players);

    // 勝敗判定（時間切れ）
    if (state.elapsedTime >= GAME_DURATION) {
      this.checkTimeUpVictory();
    }
  }

  private render(): void {
    const { state } = this;
    const [human, cpu] = state.players;

    this.renderer.render(
      state.gridMap,
      state.unitManager.getAll(),
      human.headquarters,
      cpu.headquarters,
      human.factories,
      cpu.factories,
      state.elapsedTime,
      human,
      cpu,
    );
  }

  private handleBuildFactory(): void {
    const human = this.state.players[0];
    const allFactories = [...human.factories, ...this.state.players[1].factories];
    this.constructionSystem.tryBuildFactory(human, this.state.gridMap, allFactories);
  }

  private checkTimeUpVictory(): void {
    const map = this.state.gridMap;
    const playerRate = Territory.getOccupationRate(map, TeamId.Player);
    const enemyRate = Territory.getOccupationRate(map, TeamId.Enemy);

    if (playerRate > enemyRate) {
      this.endGame(TeamId.Player);
    } else if (enemyRate > playerRate) {
      this.endGame(TeamId.Enemy);
    } else {
      this.endGame(null); // 引き分け
    }
  }

  private endGame(winner: TeamId | null): void {
    this.state.isGameOver = true;
    this.state.winner = winner;

    const overlay = document.getElementById('game-over-overlay')!;
    const text = document.getElementById('game-over-text')!;

    overlay.classList.add('visible');

    if (winner === TeamId.Player) {
      text.textContent = '🎉 勝利！';
      text.style.color = '#4488ff';
    } else if (winner === TeamId.Enemy) {
      text.textContent = '💀 敗北...';
      text.style.color = '#ff4444';
    } else {
      text.textContent = '🤝 引き分け';
      text.style.color = '#ffd700';
    }
  }

  private restart(): void {
    const overlay = document.getElementById('game-over-overlay')!;
    overlay.classList.remove('visible');
    this.init();
    this.state.elapsedTime = 0;
  }
}
