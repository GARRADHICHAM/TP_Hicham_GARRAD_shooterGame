// ─── Boss ─────────────────────────────────────────────────────────────────────
// type: 'titan' (lv1) | 'phantom' (lv2) | 'necro' (lv3)
// Phases: 1 = >60% HP, 2 = 30-60%, 3 = <30% (enragé)
class Boss extends Enemy {
  constructor(x, y, player, type = 'titan', hp = 300) {
    super(x, y, player);
    this.type       = type;
    this.r          = 30;
    this.maxHealth  = hp;
    this.health     = hp;
    this.maxSpeed   = 1.4;
    this.maxForce   = 0.08;
    this.detectionRange = 9999; // always active

    this.shootTimer    = 0;
    this.shootInterval = 90;
    this.t             = 0;  // animation clock
    this.angle         = 0;  // facing angle
    this.chargeVel     = null; // for charge attack in phase 3
    this.chargeTimer   = 0;
    this._obstacles    = [];

    // ── Enregistrement des comportements dans le BehaviorManager ─────────────
    // 'charge' retourne chargeVel si défini, sinon vecteur nul
    this.behaviorManager
      .add('avoid',  v => v.avoidObstacles(this._obstacles),               2.5)       // toujours actif
      .add('pursue', v => v.pursue(this.player),                            1.2)       // actif hors charge
      .add('charge', _ => this.chargeVel ? this.chargeVel.copy() : null,   0.6, false);// actif en phase 3
  }

  get phase() {
    let r = this.health / this.maxHealth;
    return r > 0.6 ? 1 : r > 0.3 ? 2 : 3;
  }

  applyBehaviors(gameMap, enemyBullets) {
    this.t++;

    // Vitesse et cadence de tir évoluent avec la phase
    this.maxSpeed      = [0, 1.4, 2.0, 2.8][this.phase];
    this.shootInterval = [0,  90,  65,  45 ][this.phase];

    // Mise à jour des obstacles
    this._obstacles = gameMap.getNearbyObstacles(this.pos.x, this.pos.y);

    // ── Sélection d'action selon la phase ─────────────────────────────────────
    if (this.phase === 3 && this.chargeTimer > 0) {
      // Charge en cours
      this.chargeTimer--;
      this.behaviorManager.enable('charge').disable('pursue');

    } else if (this.phase === 3 && this.t % 180 === 0) {
      // Déclenche une nouvelle charge (phase 3 uniquement)
      this.chargeVel   = p5.Vector.sub(this.player.pos, this.pos).setMag(3);
      this.chargeTimer = 30;
      this.behaviorManager.enable('charge').disable('pursue');

    } else {
      // Comportement normal : pourchasse le joueur
      this.behaviorManager.disable('charge').enable('pursue');
    }

    // ── Calcul et application de la force combinée ────────────────────────────
    this.applyForce(this.behaviorManager.compute());

    // Vise et tire
    this.angle = atan2(this.player.pos.y - this.pos.y, this.player.pos.x - this.pos.x);
    this.shootTimer--;
    if (this.shootTimer <= 0) {
      this._shoot(enemyBullets);
      this.shootTimer = this.shootInterval;
    }
  }

  _shoot(enemyBullets) {
    let spreads = {
      titan:   this.phase === 1 ? [-0.3, 0, 0.3]
              : this.phase === 2 ? [-0.4,-0.2, 0, 0.2, 0.4]
              :                    [-0.5,-0.25, 0, 0.25, 0.5],
      phantom: this.phase === 1 ? [-0.25, 0, 0.25]
              : this.phase === 2 ? [-0.4,-0.15, 0.15, 0.4]
              :                    [-0.5,-0.3,-0.1, 0.1, 0.3, 0.5],
      necro:   this.phase === 1 ? [0, 0]  // overridden below
              : this.phase === 2 ? [0, 0]
              :                    [0, 0],
    };

    // Necro shoots a ring
    if (this.type === 'necro') {
      let nb = this.phase === 1 ? 6 : this.phase === 2 ? 8 : 12;
      for (let i = 0; i < nb; i++) {
        let a  = (TWO_PI / nb) * i;
        let spd = this.phase === 3 ? 5.5 : 4;
        let bx = this.pos.x + cos(a) * (this.r + 6);
        let by = this.pos.y + sin(a) * (this.r + 6);
        enemyBullets.push(new Bullet(bx, by, a, spd, 'enemy', 10));
      }
      // Plus one aimed bullet in phase 2 & 3
      if (this.phase > 1) {
        let bx = this.pos.x + cos(this.angle) * (this.r + 6);
        let by = this.pos.y + sin(this.angle) * (this.r + 6);
        enemyBullets.push(new Bullet(bx, by, this.angle, 6, 'enemy', 14));
      }
      return;
    }

    let angles = spreads[this.type];
    let spd    = this.type === 'phantom' ? 6.5 : 5;
    let dmg    = this.type === 'titan'   ? 14  : 10;
    for (let da of angles) {
      let a  = this.angle + da;
      let bx = this.pos.x + cos(a) * (this.r + 6);
      let by = this.pos.y + sin(a) * (this.r + 6);
      enemyBullets.push(new Bullet(bx, by, a, spd, 'enemy', dmg));
    }
  }

  // Override showHealthBar with a big bar across the top
  showBossBar() {
    push();
    let bw = 500, bh = 18;
    let bx = width / 2 - bw / 2, by = 10;

    // Label
    let name = { titan: 'TITAN', phantom: 'PHANTOM', necro: 'NÉCROMANCIEN' }[this.type];
    fill(255); noStroke(); textSize(10); textAlign(CENTER, BOTTOM);
    text(`★  BOSS  —  ${name}  ★`, width / 2, by);

    // Track
    noStroke(); fill(20, 20, 35);
    rect(bx, by, bw, bh, 4);

    // Fill
    let ratio = max(0, this.health / this.maxHealth);
    let col   = this.phase === 1 ? color(220, 50, 50)
              : this.phase === 2 ? color(255, 130, 0)
              : color(255, 50, 200);
    fill(col);
    rect(bx + 1, by + 1, (bw - 2) * ratio, bh - 2, 3);

    // Shine
    fill(255, 255, 255, 25);
    rect(bx + 1, by + 1, (bw - 2) * ratio, (bh - 2) * 0.4, 3);

    // Border
    stroke(160, 40, 40); strokeWeight(1); noFill();
    rect(bx, by, bw, bh, 4);

    // HP numbers
    noStroke(); fill(255); textSize(10); textAlign(CENTER, TOP);
    text(`${this.health} / ${this.maxHealth}`, width / 2, by + bh + 2);
    pop();
  }

  show() {
    if (this.hitFlash > 0) this.hitFlash--;
    let hit = this.hitFlash > 0 && frameCount % 3 < 2;

    // Ground shadow
    push();
    noStroke(); fill(0, 0, 0, 80);
    ellipse(this.pos.x + 3, this.pos.y + 14, this.r * 2.8, 14);
    pop();

    push();
    translate(this.pos.x, this.pos.y - 8);
    rotate(this.angle);

    if      (this.type === 'titan')   this._showTitan(hit);
    else if (this.type === 'phantom') this._showPhantom(hit);
    else                              this._showNecro(hit);

    pop();
  }

  // ── TITAN ───────────────────────────────────────────────────────────────────
  _showTitan(hit) {
    let phase = this.phase;

    // Phase 3 red aura
    if (phase === 3) {
      noStroke(); fill(255, 30, 0, 30 + abs(sin(this.t * 0.1)) * 30);
      circle(0, 0, this.r * 3.5);
    }

    // Tracks (bottom)
    noStroke(); fill(hit ? color(255,200,200) : color(40, 42, 50));
    rect(-22, 10, 44, 12, 3);
    fill(hit ? color(255,255,255) : color(60, 62, 72));
    for (let i = -18; i <= 18; i += 9) circle(i, 16, 7);

    // Body hull
    fill(hit ? color(255,200,200) : color(70, 75, 90));
    rect(-20, -18, 40, 30, 4);

    // Armour plates
    fill(hit ? color(255,255,255) : color(55, 60, 75));
    rect(-18, -16, 16, 12, 2);
    rect(2,   -16, 16, 12, 2);
    rect(-18,  -2, 36,  8, 2);

    // Shoulder cannons
    fill(hit ? color(255,200,200) : color(50, 52, 65));
    rect(-28, -14, 10, 8, 3);
    rect( 18, -14, 10, 8, 3);
    // Cannon barrels
    fill(hit ? color(255,255,255) : color(35, 35, 45));
    rect(-36, -12, 10, 4, 1);
    rect( 26, -12, 10, 4, 1);

    // Main forward cannon
    fill(hit ? color(255,200,200) : color(45, 48, 60));
    rect(18,  -4, 22, 8, 2);
    // Barrel tip
    fill(hit ? color(255,255,255) : color(30, 30, 38));
    rect(38,  -3, 8, 6, 1);

    // Cockpit visor
    fill(hit ? color(255,255,200) : (phase === 2 ? color(255,140,0) : phase === 3 ? color(255,50,0) : color(0,180,255)));
    rect(-10, -15, 20, 8, 3);
    fill(255, 255, 255, 60);
    rect(-9,  -14, 8,  4, 2);

    // Exhaust vents (phase 2+)
    if (phase >= 2) {
      for (let side of [-1, 1]) {
        fill(255, 120 + abs(sin(this.t * 0.2)) * 80, 0, 180);
        circle(side * 14, 10, 6 + abs(sin(this.t * 0.15)) * 3);
      }
    }
  }

  // ── PHANTOM ─────────────────────────────────────────────────────────────────
  _showPhantom(hit) {
    let phase = this.phase;
    let pulse = abs(sin(this.t * 0.08)) * 6;

    // Outer wispy glow
    noStroke();
    fill(hit ? color(255,200,255,60) : color(80, 20, 200, 40 + pulse * 4));
    circle(0, 0, this.r * 3 + pulse);

    // Floating orbs (orbit)
    let nb = phase === 1 ? 4 : phase === 2 ? 6 : 8;
    for (let i = 0; i < nb; i++) {
      let a  = (TWO_PI / nb) * i + this.t * 0.04;
      let rd = 22 + pulse * 0.5;
      fill(hit ? color(255,255,255) : color(160, 80, 255, 200));
      circle(cos(a) * rd, sin(a) * rd, 6);
      fill(hit ? color(255,255,255) : color(200, 150, 255, 120));
      circle(cos(a) * rd, sin(a) * rd, 3);
    }

    // Flowing body (concentric ellipses)
    for (let i = 3; i >= 1; i--) {
      let r  = this.r * (0.5 + i * 0.2);
      let c  = hit ? color(255, 200, 255, 80 * i)
                   : color(100 + i * 30, 20, 220, 60 + i * 40);
      fill(c); noStroke();
      ellipse(0, 0, r * 2, r * 2.2);
    }

    // Central bright core
    fill(hit ? color(255,255,255) : color(200, 150, 255));
    circle(0, 0, this.r * 0.7);
    fill(hit ? color(255,255,255,200) : color(255, 230, 255, 200));
    circle(0, 0, this.r * 0.35);

    // Eyes
    let eyeC = phase === 3 ? color(255, 50, 50) : color(255, 255, 255);
    fill(0); circle(-8, -5, 10); circle(8, -5, 10);
    fill(eyeC); circle(-8, -5, 7); circle(8, -5, 7);
    fill(0);    circle(-7, -4, 3); circle(9, -4, 3);

    // Phase 3: distortion sparks
    if (phase === 3) {
      for (let i = 0; i < 6; i++) {
        let a  = this.t * 0.12 + i * (TWO_PI / 6);
        let rd = 14 + sin(this.t * 0.2 + i) * 5;
        fill(255, 80, 255, 200);
        circle(cos(a) * rd, sin(a) * rd, 3);
      }
    }
  }

  // ── NÉCROMANCIEN ────────────────────────────────────────────────────────────
  _showNecro(hit) {
    let phase  = this.phase;
    let pulse  = abs(sin(this.t * 0.07)) * 5;

    // Aura ténébreuse
    noStroke();
    fill(hit ? color(180,0,255,50) : color(50, 0, 80, 40 + pulse * 5));
    circle(0, 0, this.r * 3.2 + pulse);

    // Robe (large triangle/trapeze shape)
    fill(hit ? color(180,0,255) : color(30, 0, 50));
    beginShape();
    vertex(-20, 20); vertex(20, 20);
    vertex(14, -5);  vertex(-14, -5);
    endShape(CLOSE);

    // Robe details
    fill(hit ? color(200,50,255) : color(55, 0, 85));
    rect(-12, -4, 24, 14, 2);

    // Body
    fill(hit ? color(180,0,255) : color(35, 0, 55));
    rect(-10, -18, 20, 16, 3);

    // Rune patterns on robe
    stroke(hit ? color(255,200,255) : color(120, 0, 180, 160));
    strokeWeight(1);
    line(-8, 5, -8, 15);  line(0, 3, 0, 16);  line(8, 5, 8, 15);

    // Crown / horns
    noStroke(); fill(hit ? color(255,255,255) : color(140, 100, 40));
    triangle(-14, -18, -10, -18, -12, -30);
    triangle(-4,  -18,  4,  -18,   0, -34);
    triangle( 10, -18,  14, -18,  12, -30);
    // Crown gems
    fill(hit ? color(255,200,200) : color(200, 30, 30));
    circle(-12, -26, 4); circle(0, -30, 5); circle(12, -26, 4);

    // Head
    fill(hit ? color(200,200,200) : color(180, 160, 120));
    circle(0, -10, 20);

    // Skull-like face
    fill(hit ? color(255,255,255) : color(20, 0, 30));
    ellipse(-5, -12, 7, 8); ellipse(5, -12, 7, 8); // eye sockets
    fill(hit ? color(255,50,50) : color(180, 20, 20));
    circle(-5, -12, 5); circle(5, -12, 5); // glowing eyes
    fill(hit ? color(255,200,200) : color(230, 200, 160));
    rect(-4, -6, 8, 3, 1); // teeth line

    // Staff (held forward)
    stroke(hit ? color(255,255,255) : color(80, 60, 20)); strokeWeight(3);
    line(12, -14, 32, -22);
    noStroke(); fill(hit ? color(255,255,255) : color(140, 0, 200));
    circle(34, -23, 10);
    fill(hit ? color(255,255,255,200) : color(200, 100, 255, 200));
    circle(34, -23, 6);

    // Phase 3: dark tentacles
    if (phase === 3) {
      stroke(hit ? color(255,100,255) : color(100, 0, 160, 160));
      strokeWeight(2);
      for (let i = 0; i < 5; i++) {
        let a  = (TWO_PI / 5) * i + this.t * 0.05;
        let x2 = cos(a) * (28 + sin(this.t * 0.1 + i) * 6);
        let y2 = sin(a) * (28 + sin(this.t * 0.1 + i) * 6);
        line(0, 0, x2, y2);
      }
    }
  }
}
