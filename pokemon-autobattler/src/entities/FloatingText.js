export class FloatingText {
  constructor(x, y, text, color = '#fff') {
    this.x = x; this.y = y;
    this.text = text; this.color = color;
    this.life = 1.0; this.dead = false;
  }
  update(dt) {
    this.y -= 18 * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  }
  render(ctx) {
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.globalAlpha = 1;
  }
}
