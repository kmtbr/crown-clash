import { Game } from './core/Game';
import { setDeviceMode, applyModeConfig } from './constants';
import type { DeviceMode } from './constants';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

function resizeCanvas() {
  const wrapper = document.getElementById('canvas-wrapper')!;
  canvas.width = wrapper.clientWidth;
  canvas.height = wrapper.clientHeight;
}

// --- スマホ自動判定 ---
function detectInitialMode(): DeviceMode {
  // 画面幅600px以下 or タッチ主体デバイスはモバイル
  if (window.innerWidth <= 600 || ('ontouchstart' in window && window.innerWidth < 800)) {
    return 'mobile';
  }
  return 'pc';
}

function applyMode(mode: DeviceMode) {
  setDeviceMode(mode);
  applyModeConfig();
  document.body.classList.toggle('mobile-mode', mode === 'mobile');

  // ラジオボタンも同期
  const radio = document.getElementById(mode === 'mobile' ? 'mode-mobile' : 'mode-pc') as HTMLInputElement;
  if (radio) radio.checked = true;
}

// 初期モード設定
const initialMode = detectInitialMode();
applyMode(initialMode);

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let game = new Game(canvas);
game.start();

// --- PC版のモード手動切替 ---
const modeRadios = document.querySelectorAll<HTMLInputElement>('input[name="device-mode"]');
modeRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    const mode = radio.value as DeviceMode;

    applyMode(mode);

    // キャンバスサイズ再計算
    resizeCanvas();

    // ゲームを再生成
    game.destroy();
    game = new Game(canvas);
    game.start();
  });
});
