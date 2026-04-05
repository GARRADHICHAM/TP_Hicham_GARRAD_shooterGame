// ─── Door / Portal ────────────────────────────────────────────────────────────
// Placed on a floor tile.  open=false → locked stone arch
//                          open=true  → glowing animated portal
class Door extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r    = 22;      // collision radius
    this.open = false;
    this.t    = 0;       // animation time
    this.openProgress = 0; // 0→1 opening animation
  }

  unlock() { this.open = true; }

  // Returns true if an open door was entered by the player
  checkEnter(player) {
    if (!this.open) return false;
    return this.pos.dist(player.pos) < this.r + player.r - 4;
  }

  show() {
    this.t += 0.05;
    if (this.open && this.openProgress < 1) this.openProgress = min(1, this.openProgress + 0.025);

    push();
    translate(this.pos.x, this.pos.y);

    if (!this.open && this.openProgress === 0) {
      this._drawClosed();
    } else {
      this._drawPortal();
    }

    pop();
  }

  _drawClosed() {
    // Shadow
    noStroke(); fill(0, 0, 0, 60);
    ellipse(0, 6, 44, 12);

    // Stone arch frame
    fill(55, 58, 70);
    rect(-18, -28, 36, 48, 4);

    // Door surface
    fill(38, 40, 52);
    rect(-14, -24, 28, 42, 3);

    // Door panels
    fill(32, 34, 45);
    rect(-12, -22, 12, 18, 2);
    rect(0,  -22, 12, 18, 2);
    rect(-12,  -2, 12, 14, 2);
    rect(0,    -2, 12, 14, 2);

    // Arch top
    noStroke(); fill(55, 58, 70);
    arc(0, -28, 36, 20, PI, TWO_PI);

    // Lock / rune
    fill(180, 30, 30, 180);
    circle(0, -5, 8);
    fill(220, 60, 60);
    circle(0, -5, 4);

    // "LOCKED" hint text
    fill(140, 30, 30); textSize(7); textAlign(CENTER, CENTER); noStroke();
    text('FERMÉE', 0, 24);
  }

  _drawPortal() {
    let p = this.openProgress;
    let t = this.t;

    // Ground glow shadow
    noStroke(); fill(80, 0, 200, 40 * p);
    ellipse(0, 10, 60 * p, 18 * p);

    // Outer energy ring (rotating)
    for (let i = 0; i < 12; i++) {
      let a  = (TWO_PI / 12) * i + t * 0.8;
      let rd = 26 * p;
      let ex = cos(a) * rd, ey = sin(a) * rd;
      let sz = 3 + sin(t * 2 + i) * 1.5;
      fill(120 + i * 10, 40, 255, 180 * p);
      circle(ex, ey, sz);
    }

    // Middle swirl rings
    for (let ring = 3; ring >= 1; ring--) {
      let alpha = 60 + ring * 30;
      let rd    = ring * 7 * p;
      noFill();
      stroke(100 + ring * 40, 20, 255, alpha * p);
      strokeWeight(2);
      circle(0, 0, rd * 2);
    }

    // Portal fill (swirling colour)
    noStroke();
    fill(30, 0, 80, 200 * p);
    circle(0, 0, 38 * p);
    fill(60, 0, 140, 160 * p);
    circle(0, 0, 28 * p);

    // Swirling inner light
    for (let i = 0; i < 6; i++) {
      let a  = (TWO_PI / 6) * i + t * 1.5;
      let rd = 10 * p;
      fill(180, 100, 255, 200 * p);
      circle(cos(a) * rd, sin(a) * rd, 5 * p);
    }

    // Bright core
    fill(220, 180, 255, 230 * p);
    circle(0, 0, 12 * p);
    fill(255, 255, 255, 180 * p);
    circle(0, 0, 5 * p);

    // Stone arch frame (stays)
    noFill();
    stroke(80, 60, 130, 180);
    strokeWeight(3);
    rect(-18, -28, 36, 48, 4);
    arc(0, -28, 36, 20, PI, TWO_PI);

    // "ENTRÉE" hint
    noStroke(); fill(180, 120, 255, 200 * p);
    textSize(7); textAlign(CENTER, CENTER);
    text('ENTRÉE', 0, 28);
  }
}
