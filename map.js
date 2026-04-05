const TILESIZE = 40;

// 25 cols x 18 rows  →  1000 x 720 px
// 1 = wall, 0 = floor
// Door (exit) is always at col 23 row 8  →  pixel (940, 340)
// Player always spawns at (80, 80)

const MAP_GRID_1 = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// ── Niveau 2 — Usine ──────────────────────────────────────────────────────────
const MAP_GRID_2 = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,1],
  [1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,1,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,1,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// ── Niveau 3 — Labyrinthe ─────────────────────────────────────────────────────
const MAP_GRID_3 = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,1,0,0,1,0,1,1,0,1,0,0,1,0,0,1,0,0,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1],
  [1,0,0,0,1,1,0,0,1,1,0,0,0,0,0,1,1,0,0,1,1,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,1,0,0,1,1,0,0,0,0,0,1,1,0,0,1,1,0,0,0,1],
  [1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,1,0,0,1,0,1,1,0,1,0,0,1,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,1,0,0,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// ── Arène Boss — salle ouverte avec colonnes ──────────────────────────────────
const BOSS_ARENA = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

class GameMap {
  constructor(grid = MAP_GRID_1) {
    this.grid = grid;
    this.cols = grid[0].length;
    this.rows = grid.length;
    this.tileSize = TILESIZE;

    // Pré-calcule les obstacles + collecte les tuiles sol
    this._obstacles  = [];
    this._floorTiles = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c] === 1) {
          this._obstacles.push({
            pos: createVector(c * TILESIZE + TILESIZE / 2, r * TILESIZE + TILESIZE / 2),
            r: TILESIZE * 0.75,
          });
        } else {
          this._floorTiles.push({ c, r });
        }
      }
    }

    // ── Décors de sol pré-calculés (statiques) ──────────────────────────────
    this._floorDecals = [];
    const stainPalette = [
      { cr: 110, cg: 5,  cb: 5  },  // sang
      { cr: 18,  cg: 45, cb: 18 },  // mousse
      { cr: 38,  cg: 34, cb: 28 },  // crasse
    ];
    for (let { c, r } of this._floorTiles) {
      if (random() > 0.20) continue;
      let type = random(['crack', 'crack', 'stain', 'grate']);
      if (type === 'crack') {
        let segs = [];
        let cx = c * TILESIZE + random(6, TILESIZE - 6);
        let cy = r * TILESIZE + random(6, TILESIZE - 6);
        for (let i = 0; i < floor(random(2, 5)); i++) {
          let nx = cx + random(-9, 9), ny = cy + random(-9, 9);
          segs.push({ x1: cx, y1: cy, x2: nx, y2: ny });
          cx = nx; cy = ny;
        }
        this._floorDecals.push({ type: 'crack', segs, alpha: floor(random(22, 52)) });
      } else if (type === 'stain') {
        let sc = random(stainPalette);
        this._floorDecals.push({
          type: 'stain',
          x: c * TILESIZE + random(8, TILESIZE - 8),
          y: r * TILESIZE + random(8, TILESIZE - 8),
          cr: sc.cr, cg: sc.cg, cb: sc.cb,
          rw: random(10, 26), rh: random(7, 18),
          alpha: floor(random(28, 68)),
        });
      } else {
        // grate — stores tile origin
        this._floorDecals.push({
          type: 'grate',
          tx: c * TILESIZE, ty: r * TILESIZE,
          alpha: floor(random(18, 38)),
        });
      }
    }

    // ── Torches sur les faces sud des murs ──────────────────────────────────
    this._torches = [];
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] === 1 && this.grid[r + 1]?.[c] === 0) {
          if (random() < 0.13) {
            this._torches.push({
              x:     c * TILESIZE + TILESIZE / 2,
              wy:    (r + 1) * TILESIZE,   // haut de la face sud
              phase: random(TWO_PI),
            });
          }
        }
      }
    }

    // ── Particules de poussière ambiante ────────────────────────────────────
    this._dust = [];
    for (let i = 0; i < 38; i++) this._dust.push(this._spawnDust(true));
  }

  // ── Spawn d'une particule de poussière ──────────────────────────────────────
  _spawnDust(anywhere = false) {
    let ft = this._floorTiles[floor(random(this._floorTiles.length))];
    let life = floor(random(90, 210));
    return {
      x:       ft.c * TILESIZE + random(4, TILESIZE - 4),
      y:       ft.r * TILESIZE + (anywhere ? random(TILESIZE) : TILESIZE - 2),
      vx:      random(-0.12, 0.12),
      vy:      random(-0.22, -0.04),
      alpha:   floor(random(14, 44)),
      r:       random(0.8, 2.0),
      life,
      maxLife: life,
    };
  }

  // ── Mise à jour (appelée chaque frame depuis sketch.js) ─────────────────────
  update() {
    for (let i = 0; i < this._dust.length; i++) {
      let d = this._dust[i];
      d.x += d.vx; d.y += d.vy; d.life--;
      if (d.life <= 0 || this.isWallAtPixel(d.x, d.y))
        this._dust[i] = this._spawnDust();
    }
  }

  // ── Particules dessinées au-dessus des entités ───────────────────────────────
  drawParticles() {
    noStroke();
    for (let d of this._dust) {
      let fade = d.life / d.maxLife;
      fill(210, 200, 180, d.alpha * fade);
      circle(d.x, d.y, d.r * 2);
    }
  }

  // Retourne les obstacles (murs) proches d'un point (optimisation perf)
  getNearbyObstacles(px, py, range = 120) {
    return this._obstacles.filter(
      (o) => o.pos.dist(createVector(px, py)) < range,
    );
  }

  isWallAt(col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return true;
    return this.grid[row][col] === 1;
  }

  isWallAtPixel(px, py) {
    let col = floor(px / TILESIZE);
    let row = floor(py / TILESIZE);
    return this.isWallAt(col, row);
  }

  // Pousse une entité hors d'un mur
  resolveWallCollision(entity) {
    if (this.isWallAtPixel(entity.pos.x, entity.pos.y)) {
      entity.pos.sub(entity.vel);
      entity.vel.set(0, 0);
    }
  }

  // Retourne des positions aléatoires sur les tuiles sol (pour spawn)
  getSpawnPoints() {
    let pts = [];
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] === 0) {
          pts.push(
            createVector(
              c * TILESIZE + TILESIZE / 2,
              r * TILESIZE + TILESIZE / 2,
            ),
          );
        }
      }
    }
    return pts;
  }

  draw() {
    const WH = 20; // wall extrusion height in pixels (2.5D effect)
    noStroke();

    // ── Pass 1 : Floor tiles ─────────────────────────────────────────────────
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c] === 0) {
          let shade = (r + c) % 2 === 0 ? 28 : 32;
          fill(shade, shade, shade + 6);
          rect(c * TILESIZE, r * TILESIZE, TILESIZE, TILESIZE);
        }
      }
    }

    // ── Pass 2 : Floor decals ────────────────────────────────────────────────
    for (let d of this._floorDecals) {
      if (d.type === 'crack') {
        stroke(14, 14, 18, d.alpha);
        strokeWeight(1);
        noFill();
        for (let s of d.segs) line(s.x1, s.y1, s.x2, s.y2);
        noStroke();
      } else if (d.type === 'stain') {
        noStroke();
        fill(d.cr, d.cg, d.cb, d.alpha);
        ellipse(d.x, d.y, d.rw, d.rh);
      } else if (d.type === 'grate') {
        stroke(42, 42, 52, d.alpha);
        strokeWeight(0.6);
        noFill();
        for (let gx = d.tx + 4; gx < d.tx + TILESIZE; gx += 8)
          line(gx, d.ty + 2, gx, d.ty + TILESIZE - 2);
        for (let gy = d.ty + 4; gy < d.ty + TILESIZE; gy += 8)
          line(d.tx + 2, gy, d.tx + TILESIZE - 2, gy);
        noStroke();
      }
    }

    // ── Pass 3 : Torch floor glows (before wall tops so walls occlude) ───────
    noStroke();
    for (let t of this._torches) {
      let fl = 0.75 + sin(frameCount * 0.09 + t.phase) * 0.14
                    + sin(frameCount * 0.22 + t.phase * 2.1) * 0.07;
      let gx = t.x, gy = t.wy + 22;
      fill(255, 140, 30, floor(14 * fl)); circle(gx, gy, 110 * fl);
      fill(255, 130, 20, floor(28 * fl)); circle(gx, gy, 65  * fl);
      fill(255, 120, 10, floor(48 * fl)); circle(gx, gy, 32  * fl);
    }

    // ── Pass 4 : South & East faces (depth shadow, below wall tops) ──────────
    noStroke();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c] === 1) {
          // South face — visible when tile below is floor
          if (r + 1 < this.rows && this.grid[r + 1][c] === 0) {
            fill(28, 32, 48);
            rect(c * TILESIZE, (r + 1) * TILESIZE, TILESIZE, WH);
            // subtle highlight at the top of the south face
            fill(42, 46, 66);
            rect(c * TILESIZE, (r + 1) * TILESIZE, TILESIZE, 3);
          }
          // East face — visible when tile to the right is floor
          if (c + 1 < this.cols && this.grid[r][c + 1] === 0) {
            fill(38, 42, 60);
            rect((c + 1) * TILESIZE, r * TILESIZE, WH * 0.4, TILESIZE);
          }
        }
      }
    }

    // ── Pass 5 : Wall top faces ───────────────────────────────────────────────
    noStroke();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c] === 1) {
          // Main top surface — slight brick-row variation
          let rowShade = (r % 3 === 0) ? 68 : (r % 3 === 1) ? 72 : 70;
          fill(rowShade, rowShade + 4, rowShade + 28);
          rect(c * TILESIZE, r * TILESIZE, TILESIZE, TILESIZE);
          // Brick mortar lines
          fill(55, 58, 80);
          rect(c * TILESIZE, r * TILESIZE,           TILESIZE, 2);     // top
          rect(c * TILESIZE, r * TILESIZE,           2, TILESIZE);     // left
          // Bevel highlight top-left
          fill(98, 103, 134);
          rect(c * TILESIZE + 2, r * TILESIZE + 2,  TILESIZE - 2, 2);
          rect(c * TILESIZE + 2, r * TILESIZE + 2,  2, TILESIZE - 2);
          // Bevel shadow bottom-right
          fill(44, 48, 68);
          rect(c * TILESIZE, r * TILESIZE + TILESIZE - 2, TILESIZE, 2);
          rect(c * TILESIZE + TILESIZE - 2, r * TILESIZE, 2, TILESIZE);
          // Subtle center texture dot (every 2nd tile)
          if ((r + c) % 2 === 0) {
            fill(62, 66, 90);
            circle(c * TILESIZE + TILESIZE / 2, r * TILESIZE + TILESIZE / 2, 6);
          }
        }
      }
    }

    // ── Pass 6 : Torch flames on south face ───────────────────────────────────
    for (let t of this._torches) {
      let T   = frameCount * 0.08 + t.phase;
      let fl  = 0.80 + sin(T) * 0.12 + sin(T * 2.4 + 1) * 0.07;
      let fx  = t.x + sin(T * 1.7) * 1.8;
      let fy  = t.wy - 4;   // sits on south face

      // Bracket / sconce
      noStroke();
      fill(75, 65, 50);
      rect(fx - 5, fy + 1, 10, 7, 2);
      fill(55, 48, 38);
      rect(fx - 3, fy + 2, 6, 5, 1);

      // Flame (outer → inner)
      noStroke();
      fill(255, 75,  0, floor(165 * fl));
      ellipse(fx, fy - 3,  9 * fl, 13 * fl);
      fill(255, 155, 0, floor(200 * fl));
      ellipse(fx, fy - 4,  6 * fl,  9 * fl);
      fill(255, 220, 60, floor(230 * fl));
      ellipse(fx, fy - 6,  3.5 * fl, 6 * fl);
      // Bright core
      fill(255, 255, 200, 220);
      circle(fx, fy - 4, 2.5);
      // Tiny ember sparks
      for (let i = 0; i < 2; i++) {
        let ex = fx + sin(T * 2 + i * 2.5) * 4;
        let ey = fy - 8 - i * 3 + sin(T + i) * 2;
        fill(255, 180, 50, floor(160 * fl));
        circle(ex, ey, 1.5);
      }
    }
  }
}
