export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();        // touches maintenues
    this.justPressed = new Set(); // touches pressées cette frame
    this.mouse = { x: 0, y: 0, down: false, justClicked: false };

    window.addEventListener('keydown', (e) => {
      const k = this._normalize(e.key);
      if (!this.keys.has(k)) this.justPressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(this._normalize(e.key));
    });

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width)  * canvas.width;
      this.mouse.y = ((e.clientY - r.top)  / r.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', () => {
      this.mouse.down = true;
      this.mouse.justClicked = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
  }

  _normalize(k) { return k.length === 1 ? k.toLowerCase() : k; }

  isDown(key)        { return this.keys.has(this._normalize(key)); }
  wasPressed(key)    { return this.justPressed.has(this._normalize(key)); }

  endFrame() {
    this.justPressed.clear();
    this.mouse.justClicked = false;
  }
}
