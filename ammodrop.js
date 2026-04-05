class AmmoDrop extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r      = 10;
    this.amount = 10; // munitions données au joueur
    this.alive  = true;
    this.pulse  = random(TWO_PI); // phase aléatoire pour l'animation
  }

  // Retourne true si le joueur marche dessus
  checkPickup(player) {
    if (!this.alive) return false;
    if (this.pos.dist(player.pos) < this.r + player.r) {
      // Donne les munitions au joueur
      player.totalBullets += this.amount;
      this.alive = false;
      return true;
    }
    return false;
  }

  show() {
    if (!this.alive) return;
    let p = abs(sin(this.pulse + frameCount * 0.06)) * 4;

    push();
    translate(this.pos.x, this.pos.y);

    // Halo jaune pulsant
    noStroke(); fill(255, 200, 0, 50 + p * 8);
    circle(0, 0, (this.r + p) * 2.4);

    // Fond de la cartouche
    fill(60, 45, 20);
    stroke(120, 90, 30); strokeWeight(1.5);
    rect(-7, -9, 14, 18, 3);

    // Corps doré de la balle
    noStroke(); fill(200, 160, 40);
    rect(-5, -9, 10, 10, 2);

    // Pointe de la balle
    fill(220, 180, 60);
    triangle(-5, -9, 5, -9, 0, -15);

    // Cercle d'amorce
    fill(180, 130, 30);
    circle(0, 7, 5);

    // Label ×10
    fill(255); noStroke(); textSize(7);
    textAlign(CENTER, CENTER);
    text('×10', 0, 17);

    pop();
  }
}
