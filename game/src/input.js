// input.js — keyboard and mouse, both first-class: arrows / WASD to switch lane and
// jump, Space to Gobble Burst, and clickable on-screen buttons for the mouse player.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.queue = []; // pending actions: 'left' | 'right' | 'jump' | 'dash' | 'start' | 'restart'
    this.clicks = []; // {x, y} in canvas pixels, consumed by the screens
    this.keys = new Set();
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.queue.push('left');
      if (event.code === 'ArrowRight' || event.code === 'KeyD') this.queue.push('right');
      if (event.code === 'ArrowUp' || event.code === 'KeyW') this.queue.push('jump');
      if (event.code === 'Space') this.queue.push('dash');
      if (event.code === 'Enter') this.queue.push('start');
      if (event.code === 'KeyR') this.queue.push('restart');
      if (event.code === 'KeyM') this.queue.push('mute');
      if (event.code === 'KeyP') this.queue.push('pause');
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (canvas.width / rect.width);
      const y = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.clicks.push({ x, y });
    });
  }
  takeActions() { const a = this.queue; this.queue = []; return a; }
  takeClicks() { const c = this.clicks; this.clicks = []; return c; }
}
