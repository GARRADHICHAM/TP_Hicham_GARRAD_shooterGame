class Player extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r        = 14;
    this.maxSpeed = 3;

    // Santé
    this.health    = 100;
    this.maxHealth = 100;
    this.invincible = 0; // frames d'invincibilité après un coup

    // Arme courante
    this.gun = 'pistol';

    // Munitions (initialisés depuis GUN_SPECS)
    this.totalBullets  = 90;
    this.magSize       = 10;
    this.currentMag    = 10;
    this.reloading     = false;
    this.reloadTimer   = 0;
    this.reloadFrames  = 90;

    // Tir
    this.shootCooldown    = 0;
    this.shootCooldownMax = 8;
    this.angle            = 0; // direction de visée (vers la souris)
    this.flashTimer       = 0; // muzzle flash frames remaining
    this.damageMultiplier = 1.0; // upgrade multiplier

    // Dommages de contact infligés (pour debug)
    this.lastHitFlash = 0;
  }

  handleInput() {
    let vx = 0, vy = 0;
    if (keyIsDown(65) || keyIsDown(LEFT_ARROW))  vx = -1; // A / ←
    if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) vx =  1; // D / →
    if (keyIsDown(87) || keyIsDown(UP_ARROW))    vy = -1; // W / ↑
    if (keyIsDown(83) || keyIsDown(DOWN_ARROW))  vy =  1; // S / ↓

    // Normalise la diagonale
    this.vel = createVector(vx, vy);
    if (this.vel.mag() > 0) this.vel.setMag(this.maxSpeed);
  }

  aimAt(mx, my) {
    this.angle = atan2(my - this.pos.y, mx - this.pos.x);
  }

  equip(gunType) {
    this.gun = gunType;
    let spec = GUN_SPECS[gunType];
    this.shootCooldownMax = spec.cooldown;
    this.magSize          = spec.magSize;
    this.currentMag       = spec.magSize;
    this.reloadFrames     = spec.reloadFrames;
    this.totalBullets    += spec.totalAmmo;
    this.reloading        = false;
    this.shootCooldown    = 0;
  }

  shoot(bulletsArray) {
    if (this.shootCooldown > 0 || this.reloading || this.currentMag <= 0) return;
    let spec = GUN_SPECS[this.gun];
    for (let i = 0; i < spec.pellets; i++) {
      let a  = this.angle + random(-spec.spread, spec.spread);
      let bx = this.pos.x + cos(a) * (this.r + 6);
      let by = this.pos.y + sin(a) * (this.r + 6);
      bulletsArray.push(new Bullet(bx, by, a, spec.bulletSpeed, 'player', floor(spec.damage * this.damageMultiplier)));
    }
    SFX.playerShoot();
    this.flashTimer = 8;
    this.currentMag--;
    this.shootCooldown = this.shootCooldownMax;
    if (this.currentMag <= 0 && this.totalBullets > 0) this.startReload();
  }

  startReload() {
    if (this.reloading || this.totalBullets <= 0) return;
    this.reloading   = true;
    this.reloadTimer = this.reloadFrames;
  }

  takeDamage(amount) {
    if (this.invincible > 0) return;
    this.health    -= amount;
    this.invincible = 40;
    this.lastHitFlash = 12;
    if (this.health < 0) this.health = 0;
  }

  update() {
    // Mise à jour des cooldowns
    if (this.shootCooldown > 0)  this.shootCooldown--;
    if (this.invincible > 0)     this.invincible--;
    if (this.lastHitFlash > 0)   this.lastHitFlash--;
    if (this.flashTimer > 0)     this.flashTimer--;

    if (this.reloading) {
      this.reloadTimer--;
      if (this.reloadTimer <= 0) {
        let needed     = this.magSize - this.currentMag;
        let refill     = min(needed, this.totalBullets);
        this.currentMag    += refill;
        this.totalBullets  -= refill;
        this.reloading  = false;
      }
    }

    // Physique directe (WASD, pas de steering)
    this.pos.add(this.vel);
  }

  show() {
    let hit    = this.lastHitFlash > 0 && frameCount % 4 < 2;
    let moving = this.vel.mag() > 0.1;
    let bob    = moving ? sin(frameCount * 0.3) * 1.5 : 0; // oscillation marche

    // ── Ombre au sol (2.5D — dessinée sans rotation, légèrement au sud) ──
    push();
    noStroke(); fill(0, 0, 0, 70);
    ellipse(this.pos.x + 2, this.pos.y + 10, 30, 10);
    pop();

    push();
    translate(this.pos.x, this.pos.y - 6); // élévation 2.5D
    rotate(this.angle); // tout le personnage orienté vers la souris

    // ── Jambes animées ──
    let legSwing = moving ? sin(frameCount * 0.35) * 6 : 0;
    stroke(hit ? color(255,80,80) : color(30, 80, 30));
    strokeWeight(4); strokeCap(ROUND);
    // jambe gauche
    line(-4, 6, -5 + legSwing, 14 + bob);
    // jambe droite
    line(4, 6, 5 - legSwing, 14 + bob);

    // ── Corps / gilet tactique ──
    noStroke();
    fill(hit ? color(255,80,80) : color(50, 120, 50));
    rect(-7, -4, 14, 12, 3); // torse
    // Détail gilet (poches)
    fill(40, 90, 40);
    rect(-6, -1, 5, 4, 2);
    rect(1, -1, 5, 4, 2);

    // ── Bras gauche (côté opposé à l'arme) ──
    let armSwing = moving ? sin(frameCount * 0.35 + PI) * 5 : 0;
    stroke(hit ? color(255,80,80) : color(50, 120, 50));
    strokeWeight(4); strokeCap(ROUND);
    line(-7, 0, -12, 6 + armSwing);

    // ── Arme (bras droit + fusil) ──
    strokeWeight(4);
    stroke(hit ? color(255,80,80) : color(50, 120, 50));
    line(7, 0, 11, 3); // bras droit
    // fusil
    stroke(80, 80, 80); strokeWeight(5);
    line(10, 2, 22, 2);
    // canon
    stroke(50, 50, 50); strokeWeight(3);
    line(18, 2, 26, 2);
    // poignée
    strokeWeight(3); stroke(60, 40, 20);
    line(13, 2, 13, 7);
    // chargeur
    fill(60, 40, 20); noStroke();
    rect(11, 5, 4, 5, 1);

    // ── Muzzle flash ──────────────────────────────────────────────────────────
    if (this.flashTimer > 0) {
      let ft = this.flashTimer / 8.0;
      noStroke();
      fill(255, 240, 100, 230 * ft); circle(26, 2, 13 * ft);
      fill(255, 255, 200, 100 * ft); circle(26, 2, 22 * ft);
      fill(255, 180, 40,  55 * ft);  circle(26, 2, 32 * ft);
    }

    // ── Tête ──
    noStroke();
    fill(hit ? color(255,150,150) : color(210, 170, 130)); // peau
    circle(0, -10 + bob * 0.3, 13);
    // casquette tactique
    fill(hit ? color(255,80,80) : color(40, 90, 40));
    arc(0, -11 + bob * 0.3, 14, 10, PI, TWO_PI);
    rect(-7, -16 + bob * 0.3, 14, 5, 2);
    // visière
    fill(20, 20, 20, 180);
    arc(0, -11 + bob * 0.3, 14, 7, PI, TWO_PI);
    // yeux (visibles sous la visière)
    fill(255, 220, 0);
    circle(-2.5, -10 + bob * 0.3, 3);
    circle(2.5,  -10 + bob * 0.3, 3);
    fill(0);
    circle(-2.5, -10 + bob * 0.3, 1.5);
    circle(2.5,  -10 + bob * 0.3, 1.5);

    pop();
  }

  _drawHUDGun(cr, cg, cb) {
    noStroke();
    if (this.gun === 'shotgun') {
      fill(110, 65, 28); rect(-22, -3, 12, 6, 2);           // stock
      fill(cr, cg, cb);  rect(-10, -5, 22, 10, 3);          // receiver
      fill(60, 58, 55);  rect(12, -5, 16, 4, 1);            // barrel top
      fill(50, 48, 46);  rect(12,  1, 16, 4, 1);            // barrel bot
      fill(80, 55, 25);  rect(1, -7, 8, 14, 2);             // pump
      stroke(cr, cg, cb, 160); strokeWeight(1.5); noFill();
      circle(28, 0, 7);                                      // muzzle
    } else if (this.gun === 'assault') {
      noStroke();
      fill(50, 55, 50);  rect(-22, -3, 10, 6, 2);           // stock
      fill(cr, cg, cb);  rect(-12, -5, 30, 10, 2);          // body
      fill(45, 48, 45);  rect(18, -2, 16, 4, 1);            // barrel
      fill(35, 38, 35);  rect(-4,  5, 10, 11, 3);           // mag
      fill(28, 30, 35);  rect(-6, -10, 18, 5, 2);           // scope
      fill(0, 80, 200, 200); circle(-3, -8, 4); circle(8, -8, 4);
      fill(cr, cg, cb, 90); circle(-3, -8, 2); circle(8, -8, 2);
    } else if (this.gun === 'plasma') {
      noStroke();
      fill(40, 30, 55);  rect(-18, -7, 36, 14, 4);
      fill(cr, cg, cb, 140); rect(-16, -5, 32, 10, 3);
      fill(15, 12, 22);  rect(-14, -3, 28, 6, 3);
      fill(cr, cg, cb, 200);
      let gfl = 0.5 + sin(frameCount * 0.15) * 0.5;
      circle(-4, 0, 8 * gfl); circle(4, 0, 10 * gfl); circle(10, 0, 6 * gfl);
      fill(35, 28, 50);  rect(-6, 7, 10, 10, 3);
      stroke(cr, cg, cb, 80 + gfl * 70); strokeWeight(1.2); noFill();
      circle(0, 0, 26);
    } else {
      // pistol (default)
      noStroke();
      fill(90, 60, 28);  rect(-38, -3, 12, 7, 2);           // stock
      fill(52, 55, 66);  rect(-26, -5, 36, 10, 3);          // receiver
      fill(42, 42, 52);  rect(10, -2, 24, 5, 1);            // barrel
      fill(32, 32, 40);  rect(32, -3, 5, 6, 1);             // muzzle
      fill(38, 40, 50);  rect(-8, -9, 20, 4, 2);            // rails
      fill(75, 50, 20);  rect(-18, 5, 8, 12, 2);            // grip
      fill(48, 50, 60);  rect(-8,  5, 10, 13, 3);           // mag
      fill(28, 30, 36);  rect(-4, -13, 18, 5, 2);           // scope body
      fill(0, 70, 160, 200); circle(-2, -10, 4); circle(12, -10, 4);
      fill(80, 160, 255, 90); circle(-2, -10, 2); circle(12, -10, 2);
    }
  }

  showHUD() {
    push();
    const PW = 240, PH = 86;
    const PX = width  - PW - 10;
    const PY = height - PH - 10;

    // ── Panel background (semi-transparent so map shows through) ─────────────
    noStroke(); fill(4, 8, 18, 155);
    rect(PX, PY, PW, PH, 8);

    // Blue glow border
    stroke(40, 100, 200, 150); strokeWeight(1); noFill();
    rect(PX, PY, PW, PH, 8);

    // Top accent line
    noStroke(); fill(40, 100, 200, 140);
    rect(PX + 10, PY + 1, PW - 20, 2, 1);

    // ── GUN (left column) ─────────────────────────────────────────────────────
    let spec  = GUN_SPECS[this.gun];
    let [gcr, gcg, gcb] = spec.col;

    // Gun name tag above drawing
    noStroke(); fill(gcr, gcg, gcb, 200);
    textSize(7); textAlign(CENTER, CENTER);
    text(spec.label.toUpperCase(), PX + 46, PY + 10);

    push();
    translate(PX + 46, PY + 50);
    scale(0.80);
    this._drawHUDGun(gcr, gcg, gcb);
    pop();

    // ── HEALTH (right column, top) ────────────────────────────────────────────
    let col2X = PX + 96;

    noStroke(); fill(90, 140, 220); textSize(8); textAlign(LEFT, CENTER);
    text('HEALTH', col2X, PY + 14);
    fill(170, 170, 185); textSize(8); textAlign(RIGHT, CENTER);
    text(`${this.health}/${this.maxHealth}`, PX + PW - 8, PY + 14);

    let hBarX = col2X, hBarY = PY + 20, hBarW = PW - col2X + PX - 8, hBarH = 10;
    fill(15, 18, 30); rect(hBarX, hBarY, hBarW, hBarH, 3);
    let hpRatio = max(0, this.health / this.maxHealth);
    let hpC = this.health > 60 ? color(45, 210, 65)
            : this.health > 30 ? color(255, 195, 0)
            : color(255, 50, 50);
    fill(hpC); rect(hBarX + 1, hBarY + 1, (hBarW - 2) * hpRatio, hBarH - 2, 3);
    fill(255, 255, 255, 20); rect(hBarX + 1, hBarY + 1, (hBarW - 2) * hpRatio, (hBarH - 2) * 0.4, 3);
    stroke(50, 75, 130); strokeWeight(0.7); noFill();
    rect(hBarX, hBarY, hBarW, hBarH, 3);

    // ── AMMO (right column, bottom) ────────────────────────────────────────────
    noStroke(); fill(90, 140, 220); textSize(8); textAlign(LEFT, CENTER);
    text('AMMO', col2X, PY + 42);
    fill(165, 165, 180); textSize(8); textAlign(RIGHT, CENTER);
    text(`× ${this.totalBullets}`, PX + PW - 8, PY + 42);

    // Bullet pips
    let pipW = 5, pipH = 10, pipGap = 2;
    for (let i = 0; i < this.magSize; i++) {
      let bx = col2X + i * (pipW + pipGap);
      let by = PY + 49;
      noStroke();
      if (i < this.currentMag) {
        fill(200, 160, 40); rect(bx, by + 2, pipW, pipH - 2, 1);
        fill(230, 200, 80); triangle(bx, by + 2, bx + pipW, by + 2, bx + pipW * 0.5, by);
      } else {
        fill(25, 28, 40); rect(bx, by, pipW, pipH, 1);
      }
    }

    // Reload bar
    if (this.reloading) {
      let rBarX = col2X, rBarY = PY + PH - 9, rBarW = PW - col2X + PX - 8;
      noStroke(); fill(15, 18, 30); rect(rBarX, rBarY, rBarW, 5, 2);
      fill(255, 200, 0);
      rect(rBarX, rBarY, map(this.reloadTimer, this.reloadFrames, 0, 0, rBarW), 5, 2);
      fill(255, 220, 80); textSize(7); textAlign(LEFT, CENTER); noStroke();
      text('RELOADING...', rBarX, rBarY - 5);
    }

    pop();
  }
}
