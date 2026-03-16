// ============================================
// CROWN CLASH — 全ゲームパラメータ・列挙型
// ============================================

// --- デバイスモード ---
export type DeviceMode = 'pc' | 'mobile';

let currentMode: DeviceMode = 'pc';

const MODE_CONFIG = {
  pc: { gridSize: 40, cellPixelSize: 16 },
  mobile: { gridSize: 25, cellPixelSize: 16 },
} as const;

export function getDeviceMode(): DeviceMode {
  return currentMode;
}

export function setDeviceMode(mode: DeviceMode): void {
  currentMode = mode;
}

// GRID_SIZE は get でアクセスされるためモード切替に追従する
export let GRID_SIZE: number = MODE_CONFIG.pc.gridSize;
export let CELL_PIXEL_SIZE: number = MODE_CONFIG.pc.cellPixelSize;

/** モード設定を定数に反映する（setDeviceMode の後に呼ぶ） */
export function applyModeConfig(): void {
  const cfg = MODE_CONFIG[currentMode];
  GRID_SIZE = cfg.gridSize;
  CELL_PIXEL_SIZE = cfg.cellPixelSize;
}

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const GAME_DURATION = 300; // 5分 = 300秒
export const MAX_DELTA_TIME = 0.05; // 50ms上限クランプ

// --- 地形 ---
export enum Terrain {
  Plain = 0,
  Forest = 1,
  Mountain = 2,
  River = 3,
}

// --- 陣営 ---
export enum TeamId {
  Neutral = 0,
  Player = 1,
  Enemy = 2,
}

// --- 全体命令 ---
export enum GlobalCommand {
  FreeAction = 0,
  AllAttack = 1,
  Defend = 2,
  Rally = 3,
  Sabotage = 4,
}

// --- ユニット状態 ---
export enum UnitState {
  Idle = 0,
  Moving = 1,
  Painting = 2,
  Fighting = 3,
  Retreating = 4,
}

// --- ユニットステータス ---
export const UNIT_STATS = {
  hp: 100,
  attack: 10,
  moveSpeed: 2,        // グリッド/秒
  paintSpeed: 1,        // グリッド/秒
  visionRange: 3,       // グリッド
  attackInterval: 1,    // 秒
} as const;

// --- 本拠地 ---
export const HQ_STATS = {
  hp: 2000,
  defenseReduction: 0.3,  // ダメージ30%軽減
  basePowerGen: 10,       // E/秒
  visionRange: 5,         // グリッド
} as const;

// --- 工場 ---
export const FACTORY_STATS = {
  hp: 800,
  buildTime: 5,           // 秒
  powerGen: 3,            // E/秒
  baseCost: 500,
  costMultiplier: 1.3,
  productionInterval: 3,  // 秒（生産100%時）
  requiredAreaSize: 4,    // 4x4
  visionRange: 3,         // グリッド
} as const;

// --- 電力 ---
export const POWER_STATS = {
  maxStorage: 3000,
  initialStorage: 500,
} as const;

// --- 戦闘 ---
export const COMBAT_STATS = {
  engageThreshold: 1.5,   // 交戦する戦力比（自軍/敵軍）
  retreatThreshold: 0.7,  // 退避する戦力比
} as const;

// --- 森林開墾 ---
export const FOREST_STATS = {
  clearCost: 50,          // E
  clearTime: 5,           // 秒
} as const;

// --- 初期条件 ---
export const INITIAL_CONDITIONS = {
  unitCount: 5,
  territoryRadius: 1,     // 本拠地周囲のマス数（3x3 = 半径1）
} as const;

// --- スノーボール対策 ---
export const UNDERDOG_BONUS = {
  territoryThreshold: 0.3,  // 領土30%以下で発動
  productionBonus: 0.2,     // 生産速度+20%
} as const;

// --- 色定義 ---
export const COLORS = {
  // 地形
  plain: '#5a8a3c',
  forest: '#2d5a1e',
  mountain: '#6b6b6b',
  river: '#3a7bd5',
  // 領土
  playerTerritory: 'rgba(40, 100, 255, 0.45)',
  enemyTerritory: 'rgba(255, 50, 50, 0.45)',
  // ユニット
  playerUnit: '#4488ff',
  enemyUnit: '#ff4444',
  // 建物
  playerHQ: '#2266dd',
  enemyHQ: '#dd2222',
  playerFactory: '#3377ee',
  enemyFactory: '#ee3333',
  factoryConstructing: 'rgba(255, 255, 100, 0.5)',
  // UI
  hpBarGreen: '#44cc44',
  hpBarRed: '#cc4444',
  hpBarBg: '#333333',
  // グリッド
  gridLine: 'rgba(255, 255, 255, 0.08)',
} as const;
