// ─── Classe abstraite Enemy ──────────────────────────────────────────────────
// Hérite de Vehicle. Soldier et Monster en héritent.
class Enemy extends Vehicle {
  constructor(x, y, player) {
    super(x, y);
    this.player         = player;
    this.health         = 50;
    this.maxHealth      = 50;
    this.detectionRange = 280;
    this.state          = 'idle'; // 'idle' | 'chase' | 'dead'
    this.alive          = true;
    this.hitFlash       = 0;
  }

  // Ligne de vue simplifiée : vérifie quelques points sur le segment player→this
  canSeePlayer(gameMap) {
    let steps = 8;
    for (let i = 1; i < steps; i++) {
      let t  = i / steps;
      let px = lerp(this.pos.x, this.player.pos.x, t);
      let py = lerp(this.pos.y, this.player.pos.y, t);
      if (gameMap.isWallAtPixel(px, py)) return false;
    }
    return true;
  }

  takeDamage(amount) {
    this.health  -= amount;
    this.hitFlash = 10;
    if (this.health <= 0) {
      this.health = 0;
      this.alive  = false;
    }
  }

  isDead() { return !this.alive; }

  showHealthBar() {
    let bw = this.r * 3;
    let bx = this.pos.x - bw / 2;
    let by = this.pos.y - this.r - 10;
    push();
    noStroke(); fill(40, 40, 40);
    rect(bx, by, bw, 5, 2);
    let hw = map(this.health, 0, this.maxHealth, 0, bw);
    fill(this.health > 40 ? color(80, 220, 80) : color(255, 80, 80));
    rect(bx, by, hw, 5, 2);
    pop();
  }

  // Surcharge dans chaque sous-classe
  applyBehaviors(gameMap) {}
}
