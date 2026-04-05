// ─── Gun stats ────────────────────────────────────────────────────────────────
// Used by both Player (equip) and GunDrop (display)
const GUN_SPECS = {
  pistol: {
    name: 'PISTOLET',        label: 'Pistol',
    damage: 25, cooldown: 8,  magSize: 10, totalAmmo: 90,
    reloadFrames: 90,  bulletSpeed: 10, spread: 0,   pellets: 1,
    col: [160, 160, 180],
  },
  shotgun: {
    name: 'FUSIL À POMPE',   label: 'Shotgun',
    damage: 18, cooldown: 22, magSize: 6,  totalAmmo: 48,
    reloadFrames: 80,  bulletSpeed: 9,  spread: 0.28, pellets: 5,
    col: [255, 155, 40],
  },
  assault: {
    name: 'ASSAULT RIFLE',   label: 'Assault',
    damage: 18, cooldown: 4,  magSize: 25, totalAmmo: 150,
    reloadFrames: 70,  bulletSpeed: 13, spread: 0.06, pellets: 1,
    col: [60,  210, 80],
  },
  plasma: {
    name: 'CANON PLASMA',    label: 'Plasma',
    damage: 55, cooldown: 18, magSize: 5,  totalAmmo: 30,
    reloadFrames: 110, bulletSpeed: 7,  spread: 0,   pellets: 1,
    col: [180, 60,  255],
  },
};

// ─── Boss → gun drop mapping ───────────────────────────────────────────────────
const BOSS_GUN_DROP = {
  titan:   'shotgun',
  phantom: 'assault',
  necro:   'plasma',
};

// ─── GunDrop ───────────────────────────────────────────────────────────────────
class GunDrop extends Vehicle {
  constructor(x, y, gunType) {
    super(x, y);
    this.gunType = gunType;
    this.alive   = true;
    this.r       = 18;         // pickup radius
    this._phase  = random(TWO_PI);
  }

  checkPickup(player) {
    if (!this.alive) return false;
    if (this.pos.dist(player.pos) < this.r + player.r) {
      player.equip(this.gunType);
      this.alive = false;
      return true;
    }
    return false;
  }

  show() {
    if (!this.alive) return;
    let spec = GUN_SPECS[this.gunType];
    let [cr, cg, cb] = spec.col;
    let bob  = sin(frameCount * 0.06 + this._phase) * 3;
    let rot  = sin(frameCount * 0.025 + this._phase) * 0.18;
    let fl   = 0.7 + sin(frameCount * 0.09 + this._phase) * 0.3;

    // ── Glow halos ────────────────────────────────────────────────────────────
    noStroke();
    fill(cr, cg, cb, 22 * fl); circle(this.pos.x, this.pos.y, 80);
    fill(cr, cg, cb, 40 * fl); circle(this.pos.x, this.pos.y, 46);
    fill(cr, cg, cb, 70 * fl); circle(this.pos.x, this.pos.y, 26);

    // ── Ground shadow ─────────────────────────────────────────────────────────
    noStroke(); fill(0, 0, 0, 55);
    ellipse(this.pos.x + 1, this.pos.y + 8 - bob, 34, 9);

    push();
    translate(this.pos.x, this.pos.y - bob);
    rotate(rot);

    if      (this.gunType === 'shotgun') this._drawShotgun(cr, cg, cb);
    else if (this.gunType === 'assault') this._drawAssault(cr, cg, cb);
    else if (this.gunType === 'plasma')  this._drawPlasma(cr, cg, cb);

    pop();

    // ── Label ─────────────────────────────────────────────────────────────────
    push();
    textAlign(CENTER, CENTER);
    textSize(8);
    let pulse = floor(255 * (0.6 + fl * 0.4));
    fill(cr, cg, cb, pulse);
    noStroke();
    text(spec.name, this.pos.x, this.pos.y - 26 - bob);
    fill(200, 200, 200, 160);
    textSize(7);
    text('[E] RAMASSER', this.pos.x, this.pos.y - 17 - bob);
    pop();
  }

  // ── Shotgun ─────────────────────────────────────────────────────────────────
  _drawShotgun(cr, cg, cb) {
    noStroke();
    // Stock
    fill(110, 65, 28); rect(-20, -3, 12, 6, 2);
    // Receiver (fat)
    fill(cr, cg, cb); rect(-8, -5, 20, 10, 3);
    // Barrel (double)
    fill(60, 58, 55); rect(12, -5, 16, 4, 1);
    fill(50, 48, 46); rect(12, 1, 16, 4, 1);
    // Pump
    fill(80, 55, 25); rect(2, -7, 8, 14, 2);
    // Muzzle flash rim
    stroke(cr, cg, cb, 180); strokeWeight(1.5); noFill();
    circle(28, 0, 7);
  }

  // ── Assault Rifle ───────────────────────────────────────────────────────────
  _drawAssault(cr, cg, cb) {
    noStroke();
    // Stock
    fill(50, 55, 50); rect(-22, -3, 10, 6, 2);
    // Body
    fill(cr, cg, cb); rect(-12, -5, 30, 10, 2);
    // Barrel
    fill(45, 48, 45); rect(18, -2, 16, 4, 1);
    // Magazine (curved approximation)
    fill(35, 38, 35); rect(-4, 5, 10, 13, 3);
    fill(50, 55, 50); rect(-3, 6, 8, 5, 2);
    // Scope
    fill(30, 30, 35); rect(-6, -10, 18, 5, 2);
    fill(0, 80, 200, 200); circle(-3, -8, 4);
    fill(0, 80, 200, 200); circle(8, -8, 4);
    fill(cr, cg, cb, 100); circle(-3, -8, 2); circle(8, -8, 2);
    // Muzzle
    stroke(cr, cg, cb, 160); strokeWeight(1.5); noFill();
    circle(34, 0, 6);
  }

  // ── Plasma Cannon ────────────────────────────────────────────────────────────
  _drawPlasma(cr, cg, cb) {
    noStroke();
    // Main body (boxy, futuristic)
    fill(40, 30, 55); rect(-18, -7, 36, 14, 4);
    fill(cr, cg, cb, 160); rect(-16, -5, 32, 10, 3);  // color tint layer
    // Energy tube
    fill(15, 12, 22); rect(-14, -3, 28, 6, 3);
    // Plasma glow inside tube
    fill(cr, cg, cb, 200);
    let gfl = 0.5 + sin(frameCount * 0.15 + this._phase) * 0.5;
    circle(-4, 0, 8 * gfl); circle(4, 0, 10 * gfl); circle(10, 0, 6 * gfl);
    // Barrel vents
    fill(55, 40, 75);
    rect(18, -7, 10, 14, 2);
    fill(cr, cg, cb, 220);
    circle(25, -3, 4); circle(25, 3, 4);
    // Handle
    fill(35, 28, 50); rect(-6, 7, 10, 10, 3);
    // Glow rings
    stroke(cr, cg, cb, 100 + gfl * 80); strokeWeight(1.5); noFill();
    circle(0, 0, 28);
  }
}
