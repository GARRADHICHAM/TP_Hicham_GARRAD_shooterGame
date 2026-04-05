class HealthDrop extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r      = 11;
    this.amount = 10; // PV donnés au joueur
    this.alive  = true;
    this.pulse  = random(TWO_PI); // phase aléatoire pour l'animation
  }

  checkPickup(player) {
    if (!this.alive) return false;
    if (this.pos.dist(player.pos) < this.r + player.r) {
      player.health = min(player.health + this.amount, player.maxHealth);
      this.alive = false;
      return true;
    }
    return false;
  }

  show() {
    if (!this.alive) return;
    let p = abs(sin(this.pulse + frameCount * 0.055)) * 4;

    push();
    translate(this.pos.x, this.pos.y);

    // Halo rouge pulsant
    noStroke(); fill(200, 30, 30, 45 + p * 10);
    circle(0, 0, (this.r + p) * 2.6);

    // Fond blanc arrondi (style kit médical)
    fill(220, 220, 220);
    stroke(180, 180, 180); strokeWeight(1.2);
    rect(-10, -10, 20, 20, 5);

    // Croix rouge — barre horizontale
    noStroke(); fill(210, 30, 30);
    rect(-7, -3, 14, 6, 2);

    // Croix rouge — barre verticale
    rect(-3, -7, 6, 14, 2);

    // Reflet lumineux (coin haut-gauche)
    fill(255, 255, 255, 80);
    rect(-9, -9, 7, 4, 2);

    // Label +10
    fill(210, 30, 30); noStroke(); textSize(7);
    textAlign(CENTER, CENTER);
    text('+10', 0, 18);

    pop();
  }
}
