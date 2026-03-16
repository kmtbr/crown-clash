import { Game } from './core/Game';
import { setDeviceMode, applyModeConfig } from './constants';
import type { DeviceMode } from './constants';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

function resizeCanvas() {
  const wrapper = document.getElementById('canvas-wrapper')!;
  canvas.width = wrapper.clientWidth;
  canvas.height = wrapper.clientHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let game = new Game(canvas);
game.start();

// --- モード切替 ---
const modeRadios = document.querySelectorAll<HTMLInputElement>('input[name="device-mode"]');
modeRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    const mode = radio.value as DeviceMode;

    // モード定数を切替
    setDeviceMode(mode);
    applyModeConfig();

    // bodyクラスでレイアウト切替
    document.body.classList.toggle('mobile-mode', mode === 'mobile');

    // キャンバスサイズ再計算
    resizeCanvas();

    // ゲームを再生成
    game.destroy();
    game = new Game(canvas);
    game.start();
  });
});
