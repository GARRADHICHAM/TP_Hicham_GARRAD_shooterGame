// ─── Projection scalaire (depuis 5-2-PathFollowing) ─────────────────────────
function findProjection(pos, a, b) {
  let v1 = p5.Vector.sub(a, pos);
  let v2 = p5.Vector.sub(b, pos);
  v2.normalize();
  let sp = v1.dot(v2);
  v2.mult(sp);
  v2.add(pos);
  return v2;
}

// ─── Classe de base Vehicle ─────────────────────────────────────────────────
// Contient TOUS les comportements de pilotage vus en cours :
//   Seek, Flee, Pursue, Evade, Arrive, Wander, AvoidObstacles, Boundaries
class Vehicle {
  static debug = false;

  constructor(x, y) {
    this.pos      = createVector(x, y);
    this.vel      = createVector(0, 0);
    this.acc      = createVector(0, 0);
    this.maxSpeed = 3;
    this.maxForce = 0.15;
    this.r        = 12;

    // Wander
    this.distanceCercle = 60;
    this.wanderRadius   = 25;
    this.wanderTheta    = -PI / 2;
    this.displaceRange  = 0.3;

    // Chaque Vehicle possède un BehaviorManager par défaut
    this.behaviorManager = new BehaviorManager(this);
  }

  // ── SEEK ──────────────────────────────────────────────────────────────────
  // Dirige vers une cible. Si arrival=true, décélère dans la zone de freinage.
  seek(target, arrival = false) {
    let force = p5.Vector.sub(target, this.pos);
    let desiredSpeed = this.maxSpeed;
    if (arrival) {
      let distance = force.mag();
      if (distance < 100) {
        desiredSpeed = map(distance, 0, 100, 0, this.maxSpeed);
      }
    }
    force.setMag(desiredSpeed);
    force.sub(this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // ── FLEE ──────────────────────────────────────────────────────────────────
  // Fuit une cible (inverse la vitesse désirée, approche Reynolds)
  flee(target) {
    let desiredSpeed = p5.Vector.sub(this.pos, target);
    desiredSpeed.setMag(this.maxSpeed);
    let force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // ── ARRIVE ────────────────────────────────────────────────────────────────
  arrive(target) {
    return this.seek(target, true);
  }

  // ── PURSUE ────────────────────────────────────────────────────────────────
  // Prédit la position future d'un véhicule et se dirige dessus
  pursue(vehicle) {
    let target     = vehicle.pos.copy();
    let prediction = vehicle.vel.copy();
    prediction.mult(5); // 5 frames d'anticipation (réduit pour maze)
    target.add(prediction);
    return this.seek(target);
  }

  // ── EVADE ─────────────────────────────────────────────────────────────────
  evade(vehicle) {
    return this.pursue(vehicle).mult(-1);
  }

  // ── WANDER ────────────────────────────────────────────────────────────────
  // Déambulation via cercle projeté devant le véhicule (Craig Reynolds)
  wander() {
    let pointDevant = this.vel.copy();
    if (pointDevant.mag() < 0.01) pointDevant = createVector(1, 0);
    pointDevant.setMag(this.distanceCercle);
    pointDevant.add(this.pos);

    let theta           = this.wanderTheta + this.vel.heading();
    let pointSurLeCercle = createVector(
      this.wanderRadius * cos(theta),
      this.wanderRadius * sin(theta)
    );
    pointSurLeCercle.add(pointDevant);

    this.wanderTheta += random(-this.displaceRange, this.displaceRange);

    let force = p5.Vector.sub(pointSurLeCercle, this.pos);
    force.setMag(this.maxForce);
    return force;
  }

  // ── AVOID OBSTACLES ───────────────────────────────────────────────────────
  // Evitement d'obstacles circulaires (depuis 6-ObstacleAvoidance)
  // obstacles : tableau de {pos: p5.Vector, r: number}
  avoidObstacles(obstacles) {
    let ahead  = this.vel.copy().mult(30);
    let ahead2 = this.vel.copy().mult(15);

    let ptAhead  = p5.Vector.add(this.pos, ahead);
    let ptAhead2 = p5.Vector.add(this.pos, ahead2);

    let closest     = null;
    let closestDist = Infinity;

    for (let o of obstacles) {
      let d1 = o.pos.dist(ptAhead);
      let d2 = o.pos.dist(ptAhead2);
      let d3 = o.pos.dist(this.pos);
      let d  = min(d1, d2, d3);
      if (d < closestDist) { closestDist = d; closest = o; }
    }

    if (!closest) return createVector(0, 0);

    let threshold = closest.r + this.r + 4;
    if (closestDist < threshold) {
      // Force = du centre de l'obstacle vers le point ahead → pousse à l'opposé
      let refPt = closestDist === closest.pos.dist(ptAhead) ? ptAhead : ptAhead2;
      let force = p5.Vector.sub(refPt, closest.pos);
      force.setMag(this.maxSpeed);
      force.sub(this.vel);
      force.limit(this.maxForce);
      return force;
    }
    return createVector(0, 0);
  }

  // ── BOUNDARIES ────────────────────────────────────────────────────────────
  // Force de renvoi quand on approche des bords du canvas (depuis 3-Arrival)
  boundwddsaries(margin = 40) {
    let desired = null;
    if (this.pos.x < margin)          desired = createVector(this.maxSpeed, this.vel.y);
    else if (this.pos.x > width - margin)  desired = createVector(-this.maxSpeed, this.vel.y);
    if (this.pos.y < margin)          desired = createVector(this.vel.x, this.maxSpeed);
    else if (this.pos.y > height - margin) desired = createVector(this.vel.x, -this.maxSpeed);
    if (desired) {
      desired.setMag(this.maxSpeed);
      let f = p5.Vector.sub(desired, this.vel);
      f.limit(this.maxForce);
      return f;
    }
    return createVector(0, 0);
  }

  // ── PHYSIQUE ──────────────────────────────────────────────────────────────
  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);

    if (Vehicle.debug) this._drawDebug();
  }

  _drawDebug() {
    push();
    // Velocity vector (white)
    let velScaled = this.vel.copy().mult(6);
    this.drawVector(this.pos, velScaled, color(255, 255, 255, 200));

    // Ahead ray (yellow)
    let ahead = this.vel.copy().mult(30);
    this.drawVector(this.pos, ahead, color(255, 220, 0, 160));

    // Radius circle
    noFill(); stroke(0, 200, 255, 80); strokeWeight(1);
    circle(this.pos.x, this.pos.y, this.r * 2);

    pop();
  }

  // ── DESSIN (override dans les sous-classes) ───────────────────────────────
  show() {
    push();
    stroke(255); strokeWeight(2); fill(255);
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    pop();
  }

  drawVector(pos, v, col) {
    push();
    strokeWeight(2); stroke(col);
    line(pos.x, pos.y, pos.x + v.x, pos.y + v.y);
    translate(pos.x + v.x, pos.y + v.y);
    rotate(v.heading());
    fill(col); noStroke();
    triangle(0, -3, 0, 3, 8, 0);
    pop();
  }
}
