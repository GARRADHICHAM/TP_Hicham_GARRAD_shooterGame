// ─── Soldat ──────────────────────────────────────────────────────────────────
// Comportements : Pursue (quand voit le joueur) + Seek (sinon) + AvoidObstacles
// Tire sur le joueur quand il est à portée et en ligne de vue
class Soldier extends Enemy {
  constructor(x, y, player) {
    super(x, y, player);
    this.r              = 13;
    this.maxSpeed       = 2.2;
    this.maxForce       = 0.14;
    this.health         = 60;
    this.maxHealth      = 60;
    this.detectionRange = 320;

    this.shootRange       = 240;
    this.shootCooldown    = 0;
    this.shootCooldownMax = floor(random(70, 110)); // intervalle variable

    this.lastKnownPos = createVector(x, y); // dernière position connue du joueur
    this.angle        = 0; // direction de visée
    this._obstacles   = [];

    // ── Enregistrement des comportements dans le BehaviorManager ─────────────
    // Les fonctions sont des closures sur `this` (le Soldier courant)
    this.behaviorManager
      .add('avoid',  v => v.avoidObstacles(this._obstacles), 3.0)       // toujours actif
      .add('pursue', v => v.pursue(this.player),             1.5, false) // actif si joueur visible
      .add('seek',   v => v.seek(this.lastKnownPos),         0.9, false) // actif si traqué sans vue
      .add('wander', v => v.wander(),                        0.7, false);// actif si hors portée
  }

  applyBehaviors(gameMap, enemyBullets, traps = []) {
    let dist   = this.pos.dist(this.player.pos);
    let canSee = this.canSeePlayer(gameMap);

    // Mise à jour de la liste d'obstacles dynamique
    this._obstacles = [
      ...gameMap.getNearbyObstacles(this.pos.x, this.pos.y),
      ...traps.map(t => t.asObstacle()),
    ];

    if (canSee) this.lastKnownPos = this.player.pos.copy();

    // ── Sélection d'action — active/désactive les comportements selon l'état ─
    if (dist < this.detectionRange && canSee) {
      // PURSUE : voit le joueur → le pourchasse
      this.behaviorManager.enable('pursue').disable('seek').disable('wander');
      this.angle = atan2(this.player.pos.y - this.pos.y, this.player.pos.x - this.pos.x);
      if (dist < this.shootRange) this.tryShoot(enemyBullets);

    } else if (dist < this.detectionRange) {
      // SEEK vers dernière position connue : en portée mais sans vue directe
      this.behaviorManager.disable('pursue').enable('seek').disable('wander');

    } else {
      // WANDER : hors zone de détection
      this.behaviorManager.disable('pursue').disable('seek').enable('wander');
    }

    // ── Calcul et application de la force combinée ────────────────────────────
    this.applyForce(this.behaviorManager.compute());
  }

  tryShoot(enemyBullets) {
    if (this.shootCooldown > 0) { this.shootCooldown--; return; }
    let bx = this.pos.x + cos(this.angle) * (this.r + 6);
    let by = this.pos.y + sin(this.angle) * (this.r + 6);
    enemyBullets.push(new Bullet(bx, by, this.angle, 5.5, 'enemy', 12));
    SFX.enemyShoot();
    this.shootCooldown = this.shootCooldownMax;
  }

  show() {
    if (this.hitFlash > 0) this.hitFlash--;
    let hit    = this.hitFlash > 0 && frameCount % 4 < 2;
    let moving = this.vel.mag() > 0.1;
    let bob    = moving ? sin(frameCount * 0.28) * 1.5 : 0;

    // ── Ombre au sol (2.5D) ──
    push();
    noStroke(); fill(0, 0, 0, 65);
    ellipse(this.pos.x + 2, this.pos.y + 10, 28, 9);
    pop();

    push();
    translate(this.pos.x, this.pos.y - 6); // élévation 2.5D
    rotate(this.angle);

    // ── Jambes ──
    let legSwing = moving ? sin(frameCount * 0.3) * 5 : 0;
    stroke(hit ? color(255,255,255) : color(60, 40, 20));
    strokeWeight(4); strokeCap(ROUND);
    line(-4, 6, -5 + legSwing, 14 + bob);
    line(4,  6, 5  - legSwing, 14 + bob);

    // ── Corps + gilet lourd ──
    noStroke();
    fill(hit ? color(255,255,255) : color(100, 80, 40)); // camouflage
    rect(-8, -5, 16, 13, 2);
    // plaques de blindage
    fill(hit ? color(255,255,255) : color(70, 55, 25));
    rect(-7, -4, 6, 5, 1);
    rect(1,  -4, 6, 5, 1);
    rect(-7,  2, 14, 4, 1);

    // ── Bras gauche ──
    let armSwing = moving ? sin(frameCount * 0.3 + PI) * 4 : 0;
    stroke(hit ? color(255,255,255) : color(100, 80, 40));
    strokeWeight(5); strokeCap(ROUND);
    line(-8, 0, -13, 5 + armSwing);

    // ── Bras droit + fusil d'assaut ──
    strokeWeight(5);
    stroke(hit ? color(255,255,255) : color(100, 80, 40));
    line(8, 0, 12, 3);
    // corps du fusil
    stroke(50, 50, 50); strokeWeight(6);
    line(10, 1, 24, 1);
    // canon long
    stroke(40, 40, 40); strokeWeight(3);
    line(20, 1, 30, 1);
    // crosse
    stroke(70, 45, 20); strokeWeight(5);
    line(10, 1, 8, 5);
    // chargeur courbé
    fill(50, 50, 50); noStroke();
    rect(13, 2, 5, 7, 2);
    // viseur
    stroke(80, 80, 80); strokeWeight(2);
    line(14, -2, 22, -2);
    line(14, -2, 14, 1);
    line(22, -2, 22, 1);

    // ── Tête ──
    noStroke();
    // cou
    fill(hit ? color(255,255,255) : color(200, 160, 120));
    rect(-3, -7, 6, 4);
    // casque militaire
    fill(hit ? color(255,255,255) : color(60, 75, 40));
    ellipse(0, -12 + bob * 0.3, 16, 14);
    // bord du casque
    rect(-9, -10 + bob * 0.3, 18, 4, 1);
    // visage
    fill(hit ? color(255,200,200) : color(200, 160, 120));
    ellipse(0, -10 + bob * 0.3, 12, 10);
    // lunettes de vision nocturne
    fill(hit ? color(255,255,255) : color(20, 20, 20));
    rect(-5, -12 + bob * 0.3, 4, 3, 1);
    rect(1, -12 + bob * 0.3, 4, 3, 1);
    fill(hit ? color(200,255,200) : color(0, 200, 80, 180));
    circle(-3, -11 + bob * 0.3, 3);
    circle(3,  -11 + bob * 0.3, 3);
    // bouche/masque
    fill(hit ? color(255,255,255) : color(80, 60, 40));
    rect(-4, -8 + bob * 0.3, 8, 3, 2);

    pop();
    this.showHealthBar();

    if (Vehicle.debug) {
      push(); noFill(); strokeWeight(1);
      stroke(255, 160, 0, 140); circle(this.pos.x, this.pos.y, this.detectionRange * 2);
      stroke(255, 60,  60, 160); circle(this.pos.x, this.pos.y, this.shootRange * 2);
      // Line of sight to player
      stroke(255, 80, 0, 120); strokeWeight(1);
      line(this.pos.x, this.pos.y, this.player.pos.x, this.player.pos.y);
      pop();
    }
  }
}
