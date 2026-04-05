// ─── Trap ─────────────────────────────────────────────────────────────────────
// Fixed map hazard : 'spikes' (spinning) | 'fire'
// Damages any entity on contact; enemies treat it as an obstacle to avoid.
class Trap extends Vehicle {
  constructor(x, y, type = 'spikes') {
    super(x, y);
    this.type = type;
    this.r    = type === 'fire' ? 18 : 14;

    this.damage      = type === 'fire' ? 6  : 14;
    this.hitCooldown = type === 'fire' ? 30 : 60; // frames between hits per entity

    // Per-entity hit cooldown (keyed by object reference)
    this._hitTimers = new Map();

    // Animation state
    this.angle  = random(TWO_PI); // spinning angle for spikes
    this.pulseT = random(TWO_PI); // phase for fire flicker
  }

  // Call once per frame
  update() {
    if (this.type === 'spikes') this.angle += 0.045;
    this.pulseT += 0.06;

    // Decrement per-entity timers
    for (let [entity, t] of this._hitTimers) {
      if (t <= 1) this._hitTimers.delete(entity);
      else        this._hitTimers.set(entity, t - 1);
    }
  }

  // Returns true if entity was damaged this frame
  checkCollision(entity) {
    if (this._hitTimers.has(entity)) return false;
    if (this.pos.dist(entity.pos) < this.r + entity.r) {
      entity.takeDamage(this.damage);
      this._hitTimers.set(entity, this.hitCooldown);
      SFX.trapHit();
      return true;
    }
    return false;
  }

  // Circular obstacle descriptor for Vehicle.avoidObstacles()
  asObstacle() {
    return { pos: this.pos, r: this.r + 14 }; // inflated so NPCs steer wide
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    if (this.type === 'spikes') this._drawSpikes();
    else                        this._drawFire();
    pop();
  }

  // ── Spinning spikes ─────────────────────────────────────────────────────────
  _drawSpikes() {
    // Ground shadow
    noStroke(); fill(0, 0, 0, 55);
    ellipse(0, 5, this.r * 2.4, 8);

    // Base plate (static)
    fill(50, 52, 60);
    stroke(35, 37, 45); strokeWeight(1);
    circle(0, 0, this.r * 1.5);
    noStroke(); fill(38, 40, 48);
    circle(0, 0, this.r * 1.0);

    // Rotating spike assembly
    push();
    rotate(this.angle);
    let nb = 6;
    for (let i = 0; i < nb; i++) {
      push();
      rotate((TWO_PI / nb) * i);
      // Spike body (triangle pointing up = outward after rotation)
      noStroke(); fill(185, 185, 200);
      beginShape();
      vertex(0,  -this.r * 1.15);
      vertex(4,  -this.r * 0.35);
      vertex(-4, -this.r * 0.35);
      endShape(CLOSE);
      // Metallic highlight
      fill(230, 230, 240, 160);
      beginShape();
      vertex(0,  -this.r * 1.15);
      vertex(1.2, -this.r * 0.65);
      vertex(-1.2,-this.r * 0.65);
      endShape(CLOSE);
      // Blood-red tip
      fill(180, 30, 30);
      circle(0, -this.r * 1.1, 4);
      pop();
    }
    pop();

    // Center bolt
    noStroke(); fill(90, 92, 105);
    circle(0, 0, 10);
    fill(140, 142, 155);
    circle(0, 0, 5);
    fill(200, 200, 210, 120);
    circle(-1, -1, 2.5);
  }

  // ── Fire pit ────────────────────────────────────────────────────────────────
  _drawFire() {
    let t = this.pulseT;

    // Scorch / char ground
    noStroke(); fill(12, 6, 2, 180);
    ellipse(0, 3, this.r * 2.6, this.r * 1.4);
    fill(25, 12, 4, 130);
    circle(0, 0, this.r * 1.8);

    // Outer glow
    fill(200, 55, 0, 35 + sin(t) * 12);
    circle(0, 0, this.r * 3.0);

    // 5 flame tongues
    for (let i = 0; i < 5; i++) {
      let fa  = (TWO_PI / 5) * i + sin(t * 0.8 + i * 1.1) * 0.35;
      let fh  = this.r * (0.85 + sin(t * 1.4 + i * 1.3) * 0.28);
      push();
      rotate(fa - HALF_PI); // point outward/upward
      // Outer (orange-red)
      fill(210 + sin(t + i) * 20, 70 + sin(t * 1.2 + i) * 15, 0, 200);
      ellipse(0, -fh * 0.45, 11, fh);
      // Inner (yellow)
      fill(255, 195 + sin(t * 2 + i) * 25, 10, 220);
      ellipse(0, -fh * 0.4, 6, fh * 0.65);
      pop();
    }

    // Hot core
    fill(255, 240, 120, 240);
    circle(0, 0, 10 + sin(t * 2.2) * 2);
    fill(255, 255, 200, 180);
    circle(0, 0, 5);

    // Floating embers
    for (let i = 0; i < 5; i++) {
      let ex = sin(t * 1.1 + i * 1.9) * this.r * 0.65;
      let ey = cos(t * 0.9 + i * 2.3) * this.r * 0.55 - 3;
      fill(255, 140 + i * 15, 0, 200 - i * 20);
      circle(ex, ey, 2.5 - i * 0.3);
    }
  }
}
