// ─── Monstre ─────────────────────────────────────────────────────────────────
// Comportements : Wander (hors portée) + Arrive (en portée) + AvoidObstacles
// Tue le joueur au contact
class Monster extends Enemy {
  constructor(x, y, player) {
    super(x, y, player);
    this.r              = 16;
    this.maxSpeed       = 1.6;
    this.maxForce       = 0.2;
    this.health         = 80;
    this.maxHealth      = 80;
    this.detectionRange = 220;
    this.collisionDamage = 18;
    this.contactCooldown = 0;

    this.vel        = p5.Vector.random2D().mult(1); // démarre avec une vitesse aléatoire
    this._obstacles = [];

    // ── Enregistrement des comportements dans le BehaviorManager ─────────────
    this.behaviorManager
      .add('avoid',  v => v.avoidObstacles(this._obstacles), 3.0)       // toujours actif
      .add('arrive', v => v.arrive(this.player.pos),         2.0, false) // actif en chasse
      .add('wander', v => v.wander(),                        1.0);       // actif en déambulation
  }

  applyBehaviors(gameMap, traps = []) {
    let dist = this.pos.dist(this.player.pos);

    // Mise à jour de la liste d'obstacles dynamique
    this._obstacles = [
      ...gameMap.getNearbyObstacles(this.pos.x, this.pos.y),
      ...traps.map(t => t.asObstacle()),
    ];

    // ── Sélection d'action ────────────────────────────────────────────────────
    if (dist < this.detectionRange) {
      // ARRIVE : fonce sur le joueur et ralentit au contact
      this.maxSpeed = 3.8;
      this.behaviorManager.enable('arrive').disable('wander');
    } else {
      // WANDER : déambulation aléatoire
      this.maxSpeed = 1.6;
      this.behaviorManager.disable('arrive').enable('wander');
    }

    // ── Calcul et application de la force combinée ────────────────────────────
    this.applyForce(this.behaviorManager.compute());
  }

  checkCollision(player) {
    if (this.contactCooldown > 0) { this.contactCooldown--; return; }
    if (this.pos.dist(player.pos) < this.r + player.r) {
      player.takeDamage(this.collisionDamage);
      // Impulsion : repousse le joueur
      let pushDir = p5.Vector.sub(player.pos, this.pos).normalize().mult(4);
      player.pos.add(pushDir);
      this.contactCooldown = 45;
    }
  }

  show() {
    if (this.hitFlash > 0) this.hitFlash--;
    let hit     = this.hitFlash > 0 && frameCount % 4 < 2;
    let chasing = this.pos.dist(this.player.pos) < this.detectionRange;
    let t       = frameCount * 0.05; // temps animé
    let pulse   = abs(sin(t * 2)) * 4;

    // ── Ombre au sol pulsante (2.5D) ──
    push();
    noStroke(); fill(60, 0, 90, 60);
    ellipse(this.pos.x + 2, this.pos.y + 12, 30 + pulse, 10);
    pop();

    push();
    translate(this.pos.x, this.pos.y - 6); // élévation 2.5D
    // oriente vers le joueur si en chasse
    if (chasing) {
      let a = atan2(this.player.pos.y - this.pos.y, this.player.pos.x - this.pos.x);
      rotate(a);
    }

    // ── Tentacules (8 pattes animées) ──
    let nbLegs = 8;
    for (let i = 0; i < nbLegs; i++) {
      let baseAngle = (TWO_PI / nbLegs) * i;
      let wiggle    = sin(t * 3 + i * 0.8) * 0.3;
      let legAngle  = baseAngle + wiggle;
      let len1 = 14, len2 = 10;

      let x1 = cos(legAngle) * len1;
      let y1 = sin(legAngle) * len1;
      let bend = legAngle + sin(t * 2 + i) * 0.5;
      let x2 = x1 + cos(bend) * len2;
      let y2 = y1 + sin(bend) * len2;

      stroke(hit ? color(255,255,255) : color(120, 20, 160));
      strokeWeight(3); strokeCap(ROUND); noFill();
      line(cos(legAngle) * 8, sin(legAngle) * 8, x1, y1);
      strokeWeight(2);
      line(x1, y1, x2, y2);
      // griffe
      noStroke(); fill(hit ? color(255,255,255) : color(200, 0, 255));
      circle(x2, y2, 4);
    }

    // ── Corps principal ──
    noStroke();
    // lueur
    fill(hit ? color(255,255,255,60) : color(180, 0, 220, 60));
    circle(0, 0, this.r * 2 + pulse * 2);
    // peau
    fill(hit ? color(255,255,255) : color(100, 10, 140));
    circle(0, 0, this.r * 2);
    // texture alien (motif concentrique)
    fill(hit ? color(255,255,255) : color(130, 20, 170));
    circle(0, 0, this.r * 1.4);
    fill(hit ? color(255,255,255) : color(80, 5, 110));
    circle(0, 0, this.r * 0.8);

    // ── 3 yeux disposés en triangle ──
    let eyePositions = [
      { x: 0,   y: -6 },
      { x: -5,  y:  2 },
      { x:  5,  y:  2 },
    ];
    for (let ep of eyePositions) {
      // halo
      noStroke(); fill(255, 50, 50, 100);
      circle(ep.x, ep.y, 9);
      // iris
      fill(hit ? color(255,255,255) : color(255, 0, 0));
      circle(ep.x, ep.y, 7);
      // pupille qui suit le joueur
      let px = ep.x + cos(atan2(this.player.pos.y - this.pos.y, this.player.pos.x - this.pos.x) - (chasing ? 0 : 0)) * 1.5;
      let py = ep.y + sin(atan2(this.player.pos.y - this.pos.y, this.player.pos.x - this.pos.x)) * 1.5;
      fill(0);
      circle(px, py, 3);
      // reflet
      fill(255, 255, 255, 180);
      circle(ep.x - 1, ep.y - 1, 2);
    }

    // ── Bouche avec dents quand en chasse ──
    if (chasing) {
      fill(hit ? color(255,200,200) : color(180, 0, 0));
      arc(0, 5, 12, 8, 0, PI);
      fill(hit ? color(255,255,255) : color(240, 240, 200));
      // dents
      for (let d = -4; d <= 4; d += 2) {
        triangle(d, 5, d + 1, 9, d - 1, 9);
      }
    }

    pop();
    this.showHealthBar();

    if (Vehicle.debug) {
      push(); noFill(); strokeWeight(1);
      stroke(200, 60, 255, 160); circle(this.pos.x, this.pos.y, this.detectionRange * 2);
      stroke(255, 80, 80, 120);
      line(this.pos.x, this.pos.y, this.player.pos.x, this.player.pos.y);
      pop();
    }
  }
}
