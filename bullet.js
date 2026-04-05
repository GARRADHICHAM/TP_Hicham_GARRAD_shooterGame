class Bullet extends Vehicle {
  constructor(x, y, angle, speed, owner, damage = 15) {
    super(x, y);
    this.vel      = createVector(cos(angle) * speed, sin(angle) * speed);
    this.owner    = owner;   // 'player' | 'enemy'
    this.damage   = damage;
    this.r        = owner === 'player' ? 5 : 4;
    this.lifespan = 100;
    this.alive    = true;
    this.trail    = [];
  }

  update() {
    this.trail.push(this.pos.copy());
    if (this.trail.length > 6) this.trail.shift();
    this.pos.add(this.vel);
    this.lifespan--;
    if (this.lifespan <= 0) this.alive = false;
  }

  hitsEntity(entity) {
    return this.pos.dist(entity.pos) < this.r + entity.r;
  }

  hitsWall(gameMap) {
    if (gameMap.isWallAtPixel(this.pos.x, this.pos.y)) {
      this.alive = false;
      return true;
    }
    return false;
  }

  kill() { this.alive = false; }

  show() {
    // Trainée
    for (let i = 0; i < this.trail.length; i++) {
      let a  = map(i, 0, this.trail.length, 0, 120);
      let sz = map(i, 0, this.trail.length, 1, this.r * 1.2);
      push(); noStroke();
      if (this.owner === 'player') fill(255, 230, 80, a);
      else fill(255, 80, 80, a);
      circle(this.trail[i].x, this.trail[i].y, sz);
      pop();
    }
    // Corps
    push(); noStroke();
    if (this.owner === 'player') fill(255, 240, 100);
    else fill(255, 60, 60);
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
