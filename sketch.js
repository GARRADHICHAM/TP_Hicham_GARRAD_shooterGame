// ─── STEERING SHOOTER — Level System ─────────────────────────────────────────
// States: 'start' | 'playing' | 'bossroom' | 'transition' | 'paused'
//       | 'gameover' | 'win'
// Levels: 3 normal levels + boss fight after each
// ─────────────────────────────────────────────────────────────────────────────

// ── Level configs ──────────────────────────────────────────────────────────────
const LEVEL_CONFIGS = [
  { grid: null,       name: 'NIVEAU 1 — LES ÉGOUTS',  soldiers: 3, monsters: 2, bossType: 'titan',   bossHp: 280 },
  { grid: null,       name: 'NIVEAU 2 — L\'USINE',    soldiers: 5, monsters: 3, bossType: 'phantom', bossHp: 380 },
  { grid: null,       name: 'NIVEAU 3 — LABYRINTHE',  soldiers: 7, monsters: 4, bossType: 'necro',   bossHp: 500 },
];
// Grids assigned after p5 globals are available (setup)

// ── Globals ────────────────────────────────────────────────────────────────────
let gameMap, player;
let soldiers      = [];
let monsters      = [];
let playerBullets = [];
let enemyBullets  = [];
let killParticles = [];
let ammoDrops     = [];
let healthDrops   = [];
let gunDrops      = [];
let traps         = [];
let notifications = [];

let boss     = null;   // Boss instance (bossroom only)
let levelDoor = null;  // door to boss room (appears when level cleared)
let exitDoor  = null;  // door to next level (appears when boss dead)

let score        = 0;
let currentLevel = 1;  // 1-based
let gameState    = 'start'; // 'start'|'playing'|'bossroom'|'shop'|'transition'|'paused'|'gameover'|'win'
let prevState    = 'playing'; // state to restore after pause

// ── Screen shake ───────────────────────────────────────────────────────────────
let shakeIntensity = 0;

// ── Kill combo ─────────────────────────────────────────────────────────────────
let comboCount = 0;
let comboTimer = 0;

// ── Difficulty ─────────────────────────────────────────────────────────────────
let difficulty = 'normal'; // 'easy' | 'normal' | 'hard'
const DIFFICULTY_MODS = {
  easy:   { enemies: 0.6, bossHp: 0.65, enemySpeed: 0.85 },
  normal: { enemies: 1.0, bossHp: 1.00, enemySpeed: 1.00 },
  hard:   { enemies: 1.6, bossHp: 1.50, enemySpeed: 1.30 },
};

// ── High score ─────────────────────────────────────────────────────────────────
let highScore = 0;

// ── Upgrade shop ───────────────────────────────────────────────────────────────
let shopUpgrades = [];
const ALL_UPGRADES = [
  { id: 'hp',     label: '+30 VIE MAX',    desc: 'Augmente et restaure la vie',  icon: '♥', col: [255, 80,  80 ] },
  { id: 'damage', label: 'DÉGÂTS +30%',    desc: 'Vos balles infligent plus',    icon: '⚡',col: [255, 210, 40 ] },
  { id: 'speed',  label: 'VITESSE +20%',   desc: 'Déplacement plus rapide',      icon: '▶', col: [80,  200, 255] },
  { id: 'reload', label: 'RECHARGE −30%',  desc: 'Rechargement plus rapide',     icon: '↺', col: [100, 255, 100] },
  { id: 'ammo',   label: '+60 MUNITIONS',  desc: 'Plus de balles en réserve',    icon: '■', col: [200, 160, 80 ] },
  { id: 'heal',   label: 'SOINS COMPLETS', desc: 'Restaure toute la vie',        icon: '✚', col: [255, 120, 180] },
];

// Fade transition
let fadeAlpha  = 0;
let fadeDir    = 1;   // 1=fade in (darkening), -1=fade out (brightening)
let fadeTarget = ''; // state to switch to at peak

// Level banner
let bannerText  = '';
let bannerTimer = 0;

// ── Setup ──────────────────────────────────────────────────────────────────────
function setup() {
  createCanvas(1000, 720);
  textFont('monospace');
  LEVEL_CONFIGS[0].grid = MAP_GRID_1;
  LEVEL_CONFIGS[1].grid = MAP_GRID_2;
  LEVEL_CONFIGS[2].grid = MAP_GRID_3;
  highScore = parseInt(localStorage.getItem('shooterHighScore') || '0');
  // Stay on start screen — initGame() is called when player presses Enter
}

function initGame() {
  score        = 0;
  currentLevel = 1;
  comboCount   = 0;
  comboTimer   = 0;
  shakeIntensity = 0;
  shopUpgrades = [];
  player       = new Player(80, 80);

  // Apply difficulty modifiers to level configs
  let mod = DIFFICULTY_MODS[difficulty];
  const baseSoldiers = [3, 5, 7], baseMonsters = [2, 3, 4], baseBossHps = [280, 380, 500];
  LEVEL_CONFIGS.forEach((cfg, i) => {
    cfg.soldiers = max(1, floor(baseSoldiers[i] * mod.enemies));
    cfg.monsters = max(1, floor(baseMonsters[i] * mod.enemies));
    cfg.bossHp   = floor(baseBossHps[i]   * mod.bossHp);
  });

  loadLevel(1);
  gameState    = 'playing';
}

// ── Level loading ──────────────────────────────────────────────────────────────
function loadLevel(n) {
  currentLevel  = n;
  let cfg       = LEVEL_CONFIGS[n - 1];
  gameMap       = new GameMap(cfg.grid);
  player.pos    = createVector(80, 80);
  player.vel    = createVector(0, 0);
  soldiers      = [];
  monsters      = [];
  playerBullets = [];
  enemyBullets  = [];
  killParticles = [];
  ammoDrops     = [];
  healthDrops   = [];
  gunDrops      = [];
  boss          = null;
  exitDoor      = null;

  // Door spawns locked at col 23 row 8
  levelDoor = new Door(23 * 40 + 20, 8 * 40 + 20);

  spawnTraps();
  spawnLevelEnemies(cfg);

  // gameState is managed by the transition handler
  showBanner(cfg.name);
}

function loadBossRoom(n) {
  let cfg       = LEVEL_CONFIGS[n - 1];
  gameMap       = new GameMap(BOSS_ARENA);
  player.pos    = createVector(60, 360);
  player.vel    = createVector(0, 0);
  soldiers      = [];
  monsters      = [];
  playerBullets = [];
  enemyBullets  = [];
  killParticles = [];
  ammoDrops     = [];
  healthDrops   = [];
  traps         = [];
  levelDoor     = null;

  gunDrops  = [];
  boss      = new Boss(820, 360, player, cfg.bossType, cfg.bossHp);
  boss.maxSpeed *= DIFFICULTY_MODS[difficulty].enemySpeed;
  exitDoor  = null;

  // gameState is managed by the transition handler
  showBanner('BOSS — ' + cfg.bossType.toUpperCase());
}

// ── Enemy spawning ──────────────────────────────────────────────────────────────
function spawnLevelEnemies(cfg) {
  let pts = gameMap.getSpawnPoints().filter(
    p => p5.Vector.dist(p, player.pos) > 250
  );
  shuffle(pts, true);
  let idx = 0;
  let spd = DIFFICULTY_MODS[difficulty].enemySpeed;
  for (let i = 0; i < cfg.soldiers && idx < pts.length; i++, idx++) {
    let s = new Soldier(pts[idx].x, pts[idx].y, player);
    s.maxSpeed *= spd; soldiers.push(s);
  }
  for (let i = 0; i < cfg.monsters && idx < pts.length; i++, idx++) {
    let m = new Monster(pts[idx].x, pts[idx].y, player);
    m.maxSpeed *= spd; monsters.push(m);
  }
}

function spawnTraps() {
  traps = [];
  let candidates = gameMap.getSpawnPoints().filter(
    p => p5.Vector.dist(p, createVector(80, 80)) > 160
  );
  shuffle(candidates, true);
  let types = ['spikes','spikes','spikes','fire','fire','fire','spikes','fire'];
  for (let i = 0; i < types.length && i < candidates.length; i++) {
    let pt = candidates[i];
    if (!traps.some(t => t.pos.dist(pt) < 80))
      traps.push(new Trap(pt.x, pt.y, types[i]));
  }
}

// ── Banner helper ──────────────────────────────────────────────────────────────
function showBanner(txt) {
  bannerText  = txt;
  bannerTimer = 160;
}

// ── Transition helper ──────────────────────────────────────────────────────────
function startFade(target) {
  fadeTarget = target;
  fadeAlpha  = 0;
  fadeDir    = 1;
  gameState  = 'transition';
}

// ── Main draw loop ─────────────────────────────────────────────────────────────
function draw() {
  background(20, 20, 30);

  if (gameState === 'start')    { drawStartScreen(); return; }
  if (gameState === 'gameover') {
    _saveHighScore();
    drawOverlay('GAME OVER', `Score : ${score}   |   Meilleur : ${highScore}\nNiveau ${currentLevel}\n\nEntrée pour rejouer`);
    return;
  }
  if (gameState === 'win') {
    _saveHighScore();
    drawOverlay('VICTOIRE !', `Score : ${score}   |   Meilleur : ${highScore}\n\nEntrée pour rejouer`);
    return;
  }
  if (gameState === 'shop') { drawActiveScene(); drawShop(); return; }

  if (gameState === 'transition') {
    drawActiveScene();
    fadeAlpha = constrain(fadeAlpha + fadeDir * 6, 0, 255);
    noStroke(); fill(0, 0, 0, fadeAlpha);
    rect(0, 0, width, height);
    if (fadeAlpha >= 255) {
      // Execute transition
      if      (fadeTarget === 'bossroom')   loadBossRoom(currentLevel);
      else if (fadeTarget === 'nextlevel')  loadLevel(currentLevel + 1);
      else if (fadeTarget === 'win')        { SFX.stopMusic(); gameState = 'win'; return; }
      fadeDir = -1; // now fade back in
    }
    if (fadeDir === -1 && fadeAlpha <= 0) {
      // Fade-in complete — resume game
      gameState = (fadeTarget === 'bossroom') ? 'bossroom' : 'playing';
    }
    return;
  }

  if (gameState === 'paused') {
    drawActiveScene();
    drawOverlay('PAUSE', 'P pour reprendre');
    return;
  }

  // ── Screen shake ─────────────────────────────────────────────────────────────
  if (shakeIntensity > 0.5) {
    translate(random(-shakeIntensity, shakeIntensity), random(-shakeIntensity, shakeIntensity));
  }
  shakeIntensity *= 0.80;

  // ── Combo timer ───────────────────────────────────────────────────────────────
  if (comboTimer > 0) { comboTimer--; if (comboTimer === 0) comboCount = 0; }

  // ── Active gameplay (playing | bossroom) ─────────────────────────────────────
  drawActiveScene();

  // ── Player death ──────────────────────────────────────────────────────────────
  if (player.health <= 0) { SFX.stopMusic(); gameState = 'gameover'; return; }

  // ── Notifications / banner / HUD ──────────────────────────────────────────────
  updateNotifications();
  drawBanner();
  player.showHUD();
  drawScoreHUD();
}

// ── Draw the active scene (shared by playing / bossroom / paused / transition) ─
function drawActiveScene() {
  gameMap.update();
  gameMap.draw();

  // Traps
  for (let t of traps) { t.update(); t.show(); }

  // ── Level door ──────────────────────────────────────────────────────────────
  if (levelDoor) {
    levelDoor.show();
    if (gameState === 'playing' && levelDoor.checkEnter(player)) startFade('bossroom');
  }

  // ── Exit door (after boss) ──────────────────────────────────────────────────
  if (exitDoor) {
    exitDoor.show();
    if (gameState === 'bossroom' && exitDoor.checkEnter(player)) {
      if (currentLevel >= 3) startFade('win');
      else                   startFade('nextlevel');
    }
  }

  // Paused / transitioning → skip logic, just draw entities
  let simulating = (gameState === 'playing' || gameState === 'bossroom');

  // ── Player ──────────────────────────────────────────────────────────────────
  if (simulating) {
    player.handleInput();
    player.aimAt(mouseX, mouseY);
    player.update();
    gameMap.resolveWallCollision(player);
    for (let t of traps) t.checkCollision(player);
  }
  player.show();

  // ── Soldiers ──────────────────────────────────────────────────────────────
  for (let s of soldiers) {
    if (!s.alive) continue;
    if (simulating) {
      s.applyBehaviors(gameMap, enemyBullets, traps);
      s.update();
      gameMap.resolveWallCollision(s);
      for (let t of traps) t.checkCollision(s);
    }
    s.show();
  }

  // ── Monsters ──────────────────────────────────────────────────────────────
  for (let m of monsters) {
    if (!m.alive) continue;
    if (simulating) {
      m.applyBehaviors(gameMap, traps);
      m.update();
      gameMap.resolveWallCollision(m);
      m.checkCollision(player);
      for (let t of traps) t.checkCollision(m);
    }
    m.show();
  }

  // ── Boss ──────────────────────────────────────────────────────────────────
  if (boss && boss.alive) {
    if (simulating) {
      boss.applyBehaviors(gameMap, enemyBullets);
      boss.update();
      gameMap.resolveWallCollision(boss);
      for (let t of traps) t.checkCollision(boss);
    }
    boss.show();
    boss.showBossBar();
  }

  // ── Bullets ───────────────────────────────────────────────────────────────
  for (let b of playerBullets) { if (simulating) { b.update(); b.hitsWall(gameMap); } b.show(); }
  for (let b of enemyBullets)  { if (simulating) { b.update(); b.hitsWall(gameMap); } b.show(); }

  // ── Ambient dust particles (above floor/entities, below HUD) ─────────────
  gameMap.drawParticles();

  if (!simulating) return;

  // ── Collisions ──────────────────────────────────────────────────────────────
  resolveCollisions();
  updateKillParticles();

  // ── Cleanup ──────────────────────────────────────────────────────────────────
  playerBullets = playerBullets.filter(b => b.alive);
  enemyBullets  = enemyBullets.filter(b => b.alive);
  soldiers      = soldiers.filter(s => s.alive);
  monsters      = monsters.filter(m => m.alive);

  // ── Drops ─────────────────────────────────────────────────────────────────────
  for (let a of ammoDrops)   { if (a.checkPickup(player)) { spawnNotification('+10 MUNITIONS', player.pos.copy()); SFX.pickupAmmo(); }   a.show(); }
  for (let h of healthDrops) { if (h.checkPickup(player)) { spawnNotification('+10 VIE', player.pos.copy());       SFX.pickupHealth(); } h.show(); }
  ammoDrops   = ammoDrops.filter(a => a.alive);
  healthDrops = healthDrops.filter(h => h.alive);

  // ── Level cleared → unlock door ─────────────────────────────────────────────
  if (gameState === 'playing' && soldiers.length === 0 && monsters.length === 0 && levelDoor && !levelDoor.open) {
    levelDoor.unlock();
    SFX.doorOpen();
    SFX.levelComplete();
    spawnNotification('PORTAIL OUVERT !', createVector(width / 2, height / 2));
  }

  // ── Boss dead → open upgrade shop ────────────────────────────────────────────
  if (gameState === 'bossroom' && boss && !boss.alive && !exitDoor) {
    spawnDeathParticles(boss.pos, [255, 200, 50]);
    score += 500;
    SFX.bossDie();
    spawnNotification('BOSS ÉLIMINÉ !  +500', createVector(width / 2, height / 2));
    _generateShopUpgrades(3);
    // Short delay via a flag so particles play first
    exitDoor = null; // keep null — applyUpgrade() will create it after shop
    gameState = 'shop';
  }

  // ── Gun drops ─────────────────────────────────────────────────────────────────
  for (let g of gunDrops) {
    g.show();
    if (g.checkPickup(player)) {
      spawnNotification('✦ ' + GUN_SPECS[g.gunType].name + ' ÉQUIPÉE !', player.pos.copy());
      SFX.pickupAmmo();
    }
  }
  gunDrops = gunDrops.filter(g => g.alive);
}

// ── Collisions ────────────────────────────────────────────────────────────────
function resolveCollisions() {
  for (let b of playerBullets) {
    if (!b.alive) continue;
    for (let s of soldiers) {
      if (s.alive && b.hitsEntity(s)) {
        s.takeDamage(b.damage); b.kill();
        applyScreenShake(3);
        if (!s.alive) {
          registerComboKill();
          score += floor(100 * getComboMult());
          spawnDeathParticles(s.pos, [200,100,30]);
          ammoDrops.push(new AmmoDrop(s.pos.x, s.pos.y));
          SFX.enemyDie();
          applyScreenShake(6);
        }
        break;
      }
    }
    for (let m of monsters) {
      if (m.alive && b.hitsEntity(m)) {
        m.takeDamage(b.damage); b.kill();
        applyScreenShake(3);
        if (!m.alive) {
          registerComboKill();
          score += floor(150 * getComboMult());
          spawnDeathParticles(m.pos, [140,30,180]);
          healthDrops.push(new HealthDrop(m.pos.x, m.pos.y));
          SFX.monsterDie();
          applyScreenShake(6);
        }
        break;
      }
    }
    if (boss && boss.alive && b.hitsEntity(boss)) {
      boss.takeDamage(b.damage); b.kill();
      SFX.bossHit();
      applyScreenShake(5);
    }
  }
  for (let b of enemyBullets) {
    if (b.alive && b.hitsEntity(player)) {
      player.takeDamage(b.damage); b.kill();
      SFX.playerHit();
      applyScreenShake(10);
    }
  }
}

// ── Notifications ─────────────────────────────────────────────────────────────
function spawnNotification(text, pos) {
  notifications.push({ text, pos: pos.copy(), life: 100 });
}
function updateNotifications() {
  for (let n of notifications) {
    n.pos.y -= 0.6; n.life--;
    let alpha = map(n.life, 0, 100, 0, 255);
    push(); noStroke(); fill(255, 220, 60, alpha);
    textSize(14); textAlign(CENTER, CENTER);
    text(n.text, n.pos.x, n.pos.y); pop();
  }
  notifications = notifications.filter(n => n.life > 0);
}

// ── Level banner ──────────────────────────────────────────────────────────────
function drawBanner() {
  if (bannerTimer <= 0) return;
  bannerTimer--;
  let alpha = bannerTimer > 120 ? 255 : map(bannerTimer, 0, 120, 0, 255);
  push();
  noStroke(); fill(0, 0, 0, alpha * 0.6);
  rect(0, height / 2 - 34, width, 52);
  fill(80, 200, 255, alpha);
  textSize(28); textAlign(CENTER, CENTER);
  text(bannerText, width / 2, height / 2 - 10);
  pop();
}

// ── Death particles ────────────────────────────────────────────────────────────
function spawnDeathParticles(pos, col) {
  for (let i = 0; i < 16; i++) {
    let v = p5.Vector.random2D().mult(random(1, 5));
    killParticles.push({ pos: pos.copy(), vel: v, life: 255, size: random(4,12), col: color(col[0],col[1],col[2]) });
  }
}
function updateKillParticles() {
  for (let p of killParticles) {
    p.pos.add(p.vel); p.vel.mult(0.9); p.life -= 8;
    push(); noStroke(); fill(red(p.col), green(p.col), blue(p.col), p.life);
    circle(p.pos.x, p.pos.y, p.size); pop();
  }
  killParticles = killParticles.filter(p => p.life > 0);
}

// ── Screen shake ──────────────────────────────────────────────────────────────
function applyScreenShake(n) {
  shakeIntensity = max(shakeIntensity, n);
}

// ── Kill combo ────────────────────────────────────────────────────────────────
function registerComboKill() {
  comboCount++;
  comboTimer = 180; // 3-second window at 60fps
}
function getComboMult() {
  if (comboCount <= 1) return 1.0;
  if (comboCount <= 3) return 1.5;
  if (comboCount <= 6) return 2.0;
  return 3.0;
}

// ── High score persistence ────────────────────────────────────────────────────
function _saveHighScore() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('shooterHighScore', highScore);
  }
}


// ── Upgrade shop ──────────────────────────────────────────────────────────────
function _generateShopUpgrades(n) {
  let pool = [...ALL_UPGRADES];
  shuffle(pool, true);
  shopUpgrades = pool.slice(0, n);
}

function getShopCardRects() {
  let n = shopUpgrades.length;
  let cardW = 165, cardH = 150, gap = 22;
  let totalW = n * cardW + (n - 1) * gap;
  let sx = (width - totalW) / 2, sy = 200;
  return shopUpgrades.map((_, i) => ({ x: sx + i * (cardW + gap), y: sy, w: cardW, h: cardH }));
}

function applyUpgrade(upgrade) {
  switch (upgrade.id) {
    case 'hp':     player.maxHealth += 30; player.health = min(player.health + 30, player.maxHealth); break;
    case 'damage': player.damageMultiplier = (player.damageMultiplier || 1.0) * 1.3; break;
    case 'speed':  player.maxSpeed *= 1.2; break;
    case 'reload':
      player.reloadFrames    = max(20, floor(player.reloadFrames    * 0.70));
      player.shootCooldownMax = max(4,  floor(player.shootCooldownMax * 0.70));
      break;
    case 'ammo':  player.totalBullets += 60; break;
    case 'heal':  player.health = player.maxHealth; break;
  }
  spawnNotification('✦ ' + upgrade.label, createVector(width / 2, height / 2));

  // Now spawn exit door + gun drop after upgrade chosen
  exitDoor = new Door(23 * 40 + 20, 8 * 40 + 20);
  exitDoor.unlock();
  SFX.doorOpen();
  let bossType = LEVEL_CONFIGS[currentLevel - 1].bossType;
  let droppedGun = BOSS_GUN_DROP[bossType];
  if (droppedGun && boss) {
    gunDrops.push(new GunDrop(boss.pos.x, boss.pos.y + 30, droppedGun));
    spawnNotification('ARME LÂCHÉE : ' + GUN_SPECS[droppedGun].name, createVector(width / 2, height / 2 - 36));
  }

  gameState = 'bossroom';
}

function drawShop() {
  push();
  // Semi-transparent overlay
  noStroke(); fill(0, 0, 0, 210);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);

  // Title
  fill(255, 210, 40); textSize(32); noStroke();
  text('BOUTIQUE', width / 2, 80);
  fill(180, 185, 210); textSize(13);
  text('Choisissez une amélioration avant de continuer', width / 2, 118);

  // Divider
  stroke(80, 70, 30, 160); strokeWeight(1);
  line(160, 140, width - 160, 140);
  noStroke();

  // Upgrade cards
  let rects = getShopCardRects();
  for (let i = 0; i < shopUpgrades.length; i++) {
    let u = shopUpgrades[i];
    let r = rects[i];
    let [cr, cg, cb] = u.col;

    // Hover glow
    let hov = (mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h);
    if (hov) { fill(cr, cg, cb, 25); noStroke(); rect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12); }

    // Card background
    fill(14, 18, 34, hov ? 255 : 210);
    rect(r.x, r.y, r.w, r.h, 10);

    // Card border
    stroke(cr, cg, cb, hov ? 255 : 140); strokeWeight(hov ? 2.5 : 1.5); noFill();
    rect(r.x, r.y, r.w, r.h, 10);
    noStroke();

    // Icon
    fill(cr, cg, cb); textSize(32);
    text(u.icon, r.x + r.w / 2, r.y + 50);

    // Label
    fill(240, 245, 255); textSize(13);
    text(u.label, r.x + r.w / 2, r.y + 95);

    // Description
    fill(140, 150, 175); textSize(10);
    text(u.desc, r.x + r.w / 2, r.y + 122);
  }

  // Prompt
  fill(100, 110, 140); textSize(11);
  text('Cliquez sur une carte pour choisir', width / 2, height - 30);

  pop();
}

// ── HUD ───────────────────────────────────────────────────────────────────────
function drawScoreHUD() {
  push();
  noStroke(); textSize(13); textAlign(LEFT, TOP);
  fill(255);
  text(`Score : ${score}`, 10, height - 72);
  fill(180, 180, 200);
  text(`Meilleur : ${highScore}`, 10, height - 56);
  fill(255);
  text(`Niveau ${currentLevel} / 3`, 10, height - 40);

  // Combo indicator
  if (comboCount >= 2) {
    let mult = getComboMult();
    let alpha = map(comboTimer, 0, 180, 80, 255);
    let pulse = 0.92 + sin(frameCount * 0.18) * 0.08;
    fill(255, 200, 40, alpha);
    textSize(floor(15 * pulse)); textAlign(RIGHT, TOP);
    text(`COMBO ×${comboCount}  (×${nf(mult, 1, 1)})`, width - 122, height - 72);
  }

  fill(130, 140, 170); textSize(10); textAlign(CENTER, BOTTOM);
  text('WASD déplacer  |  CLIC tirer  |  R recharger  |  P pause  |  M son', width / 2, height - 2);
  pop();

}

// ── Screens ───────────────────────────────────────────────────────────────────
function drawStartScreen() {
  let T = frameCount;
  background(5, 7, 15);

  // ── Animated dot-grid background ─────────────────────────────────────────
  noStroke();
  let gs = 34;
  for (let gx2 = 0; gx2 < width; gx2 += gs) {
    for (let gy2 = 0; gy2 < height; gy2 += gs) {
      let d = dist(gx2, gy2, width / 2, height / 2);
      let a = map(d, 0, 700, 55, 8) + sin(T * 0.022 + gx2 * 0.009 + gy2 * 0.011) * 14;
      fill(38, 72, 155, max(0, a)); circle(gx2, gy2, 1.8);
    }
  }

  // Silhouettes
  _drawStartDecoEnemies(T);

  // Dark vignette
  for (let i = 0; i < 6; i++) {
    noStroke(); fill(5, 7, 15, 28 + i * 12);
    rect(0, height / 2 - i * 60, width, i * 120);
  }

  push();

  // ══════════════════════════════════════════════════════════════════════════
  // HEADER — full width title band
  // ══════════════════════════════════════════════════════════════════════════
  let pulse = 0.91 + sin(T * 0.038) * 0.09;

  // Glow layers
  noStroke();
  for (let g = 4; g > 0; g--) { fill(20, 75, 195, 9 * pulse * g); rect(0, 30, width, 72); }

  // Accent lines flanking the title
  stroke(40, 100, 220, 110 * pulse); strokeWeight(1.5);
  line(55, 67, 230, 67);  line(width - 55, 67, width - 230, 67);

  // Title
  textAlign(CENTER, CENTER);
  textSize(50); stroke(0, 35, 115); strokeWeight(3);
  fill(floor(45 * pulse), floor(155 * pulse), 255);
  text('STEERING SHOOTER', width / 2, 67);

  // Tagline
  noStroke(); textSize(10.5); fill(75, 120, 200, 195);
  text('3 NIVEAUX  ·  3 BOSS  ·  COMPORTEMENTS IA AUTONOMES', width / 2, 97);

  // Full-width rule
  stroke(28, 55, 125, 150); strokeWeight(1);
  line(36, 116, width - 36, 116);

  // ══════════════════════════════════════════════════════════════════════════
  // TWO-COLUMN BODY   (y 130 → 420)
  // LEFT  x 36  w 300     RIGHT  x 370  w 594
  // ══════════════════════════════════════════════════════════════════════════
  let lx = 36, lw = 300, rx = 370, rw = 594, ty = 132;

  // ── LEFT: Objective ───────────────────────────────────────────────────────
  noStroke(); fill(9, 13, 26, 230); rect(lx, ty, lw, 96, 7);
  stroke(35, 70, 150, 90); strokeWeight(1); noFill(); rect(lx, ty, lw, 96, 7); noStroke();

  textAlign(LEFT, CENTER);
  fill(70, 150, 255); textSize(9.5);
  text('OBJECTIF', lx + 12, ty + 13);
  fill(170, 185, 215); textSize(9.5);
  let obj = [
    '① Élimine tous les ennemis',
    '② Entre dans le portail magique',
    '③ Bats le Boss, choisis une amélioration',
    '④ Complète les 3 niveaux pour gagner',
  ];
  for (let i = 0; i < obj.length; i++) text(obj[i], lx + 12, ty + 30 + i * 17);

  // ── LEFT: Controls ────────────────────────────────────────────────────────
  let cy3 = ty + 106;
  noStroke(); fill(9, 13, 26, 230); rect(lx, cy3, lw, 178, 7);
  stroke(35, 70, 150, 90); strokeWeight(1); noFill(); rect(lx, cy3, lw, 178, 7); noStroke();

  textAlign(LEFT, CENTER);
  fill(70, 150, 255); textSize(9.5);
  text('CONTRÔLES', lx + 12, cy3 + 13);

  let ctrls = [
    ['WASD / Flèches', 'Déplacer'],
    ['Souris',         'Viser'],
    ['Clic gauche',    'Tirer'],
    ['R',              'Recharger'],
    ['P',              'Pause / Reprendre'],
    ['M',              'Couper le son'],
    ['O',              'Mode debug IA'],
    ['Entrée',         'Démarrer / Rejouer'],
  ];
  for (let i = 0; i < ctrls.length; i++) {
    let ky = cy3 + 30 + i * 19;
    noStroke(); fill(22, 30, 54); rect(lx + 8, ky - 7, 100, 15, 3);
    fill(130, 168, 255); textSize(9); text(ctrls[i][0], lx + 12, ky + 1);
    fill(165, 180, 210); text('→  ' + ctrls[i][1], lx + 116, ky + 1);
  }

  // ── RIGHT: Level cards (stacked vertically) ───────────────────────────────
  let levels = [
    { n: 1, zone: 'LES ÉGOUTS',  boss: 'TITAN',   tag: 'Charge brutale · tank lent',    col: [70,  135, 255], enemies: '3 Soldats  ·  2 Monstres' },
    { n: 2, zone: "L'USINE",     boss: 'PHANTOM', tag: 'Vitesse et esquive',             col: [175,  70, 255], enemies: '5 Soldats  ·  3 Monstres' },
    { n: 3, zone: 'LABYRINTHE', boss: 'NÉCRO',   tag: 'Invocateur · puissance absolue', col: [255,  70,  70], enemies: '7 Soldats  ·  4 Monstres' },
  ];
  let cardH = 86, cardGap = 10;
  for (let i = 0; i < 3; i++) {
    let lv = levels[i];
    let [cr, cg, cb] = lv.col;
    let cardY = ty + i * (cardH + cardGap);
    let bob   = sin(T * 0.038 + i * 1.4) * 2.5;

    // Shadow
    noStroke(); fill(0, 0, 0, 60); rect(rx + 4, cardY + bob + 4, rw, cardH, 8);
    // Card bg
    fill(9, 12, 26, 238); rect(rx, cardY + bob, rw, cardH, 8);
    // Left accent bar
    fill(cr, cg, cb, 210); rect(rx, cardY + bob, 5, cardH, 8, 0, 0, 8);
    // Watermark number
    textAlign(RIGHT, CENTER);
    fill(cr, cg, cb, 16); textSize(68);
    text('0' + lv.n, rx + rw - 14, cardY + bob + cardH / 2);
    // Level title
    textAlign(LEFT, CENTER);
    fill(cr, cg, cb); textSize(14);
    text('NIVEAU ' + lv.n + '  —  ' + lv.zone, rx + 18, cardY + bob + 20);
    // Enemy count
    fill(148, 162, 195); textSize(9.5);
    text(lv.enemies, rx + 18, cardY + bob + 40);
    // Boss badge
    noStroke(); fill(18, 14, 32, 230); rect(rx + 18, cardY + bob + 54, 280, 22, 4);
    fill(cr, cg, cb, 210); textSize(9);
    text('BOSS  ›  ' + lv.boss + '   ·   ' + lv.tag, rx + 26, cardY + bob + 65);
    // Card border
    stroke(cr, cg, cb, 70); strokeWeight(1); noFill(); rect(rx, cardY + bob, rw, cardH, 8);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // BOTTOM BAR — difficulty + score + enter button
  // ══════════════════════════════════════════════════════════════════════════
  let barY = ty + 3 * (cardH + cardGap) + 16;  // sits just below tallest column

  stroke(28, 52, 118, 130); strokeWeight(1);
  line(36, barY, width - 36, barY);

  // ── Difficulty ────────────────────────────────────────────────────────────
  textAlign(LEFT, CENTER); noStroke();
  fill(100, 125, 180, 200); textSize(9.5);
  text('DIFFICULTÉ', lx, barY + 26);

  // Difficulty constants (must match mouseClicked)
  const _DIF = [
    { diff: 'easy',   label: 'FACILE',    col: [55,  195, 95 ] },
    { diff: 'normal', label: 'NORMAL',    col: [70,  150, 255] },
    { diff: 'hard',   label: 'DIFFICILE', col: [255,  65,  65] },
  ];
  const _DBW = 108, _DBH = 30, _DBGAP = 10, _DBY = barY + 11, _DBX0 = lx + 98;

  for (let i = 0; i < _DIF.length; i++) {
    let d = _DIF[i];
    let bx = _DBX0 + i * (_DBW + _DBGAP);
    let [cr, cg, cb] = d.col;
    let sel = (difficulty === d.diff);
    // Glow behind selected
    if (sel) { noStroke(); fill(cr, cg, cb, 22); rect(bx - 3, _DBY - 3, _DBW + 6, _DBH + 6, 9); }
    fill(sel ? color(cr, cg, cb, 210) : color(13, 17, 32, 210));
    noStroke(); rect(bx, _DBY, _DBW, _DBH, 6);
    stroke(cr, cg, cb, sel ? 230 : 75); strokeWeight(sel ? 2 : 1); noFill();
    rect(bx, _DBY, _DBW, _DBH, 6); noStroke();
    fill(sel ? 255 : color(cr, cg, cb, 180));
    textSize(10); textAlign(CENTER, CENTER);
    text(d.label, bx + _DBW / 2, _DBY + _DBH / 2);
  }

  // ── High score badge ──────────────────────────────────────────────────────
  textAlign(RIGHT, CENTER); noStroke();
  fill(20, 28, 52, 200); rect(width - 36 - 180, barY + 11, 180, 30, 6);
  stroke(55, 80, 140, 90); strokeWeight(1); noFill(); rect(width - 36 - 180, barY + 11, 180, 30, 6); noStroke();
  fill(255, 210, 60); textSize(9.5);
  text('★  MEILLEUR  ' + highScore, width - 44, barY + 26);

  // ── Enter button ──────────────────────────────────────────────────────────
  let blink   = (floor(T / 28) % 2 === 0);
  let bAlpha  = blink ? 255 : 140;
  let bPulse  = 0.96 + sin(T * 0.06) * 0.04;
  let btnW = 370, btnH = 46, btnX = width / 2 - btnW / 2, btnY = barY + 52;

  // Shadow
  noStroke(); fill(0, 0, 0, 80); rect(btnX + 3, btnY + 3, btnW, btnH, 10);
  // Fill
  fill(7, 12, 30, 190); rect(btnX, btnY, btnW, btnH, 10);
  // Inner glow
  fill(55, 150, 255, 18 * pulse); rect(btnX, btnY, btnW, btnH, 10);
  // Border
  stroke(55, 148, 255, bAlpha * 0.85); strokeWeight(2); noFill(); rect(btnX, btnY, btnW, btnH, 10);
  // Text
  noStroke(); fill(55, floor(195 * bPulse), 255, bAlpha);
  textSize(16); textAlign(CENTER, CENTER);
  text('▶   APPUIE SUR ENTRÉE POUR JOUER', width / 2, btnY + btnH / 2);

  // Sub-hint
  fill(45, 55, 88, 170); textSize(8.5);
  text('Cliquez sur FACILE / NORMAL / DIFFICILE pour choisir la difficulté', width / 2, btnY + btnH + 14);

  // ── Version ───────────────────────────────────────────────────────────────
  fill(30, 38, 60); textSize(8); textAlign(CENTER, BOTTOM);
  text('Steering Behaviors  ·  M2 IA2  ·  2025 / 2026', width / 2, height - 5);

  pop();
}

// ── Decorative drifting enemy silhouettes on start screen ─────────────────────
let _startEnemies = null;
function _drawStartDecoEnemies(T) {
  if (!_startEnemies) {
    _startEnemies = [];
    for (let i = 0; i < 6; i++) {
      _startEnemies.push({
        x: random(width), y: random(height),
        angle: random(TWO_PI), speed: random(0.6, 1.2),
        size: random(10, 18), type: random(['soldier', 'monster']),
      });
    }
  }
  for (let e of _startEnemies) {
    e.angle += sin(T * 0.008 + e.x * 0.01) * 0.03;
    e.x = (e.x + cos(e.angle) * e.speed + width)  % width;
    e.y = (e.y + sin(e.angle) * e.speed + height) % height;
    push();
    translate(e.x, e.y);
    rotate(e.angle);
    noStroke();
    if (e.type === 'soldier') {
      fill(180, 100, 30, 60); rect(-e.size * 0.4, -e.size * 0.5, e.size * 0.8, e.size, 3);
      fill(160, 80, 20, 60);  circle(0, -e.size * 0.7, e.size * 0.7);
    } else {
      fill(100, 40, 140, 60); circle(0, 0, e.size * 1.4);
      fill(120, 50, 180, 40); circle(0, 0, e.size * 2);
    }
    pop();
  }
}

function drawOverlay(title, subtitle) {
  push();
  fill(0,0,0,200); noStroke(); rect(0,0,width,height);
  textAlign(CENTER,CENTER);
  textSize(48); fill(80,200,255); stroke(0,100,180); strokeWeight(3);
  text(title, width/2, height/2 - 60);
  noStroke(); fill(200,230,255); textSize(16);
  subtitle.split('\n').forEach((l,i) => text(l, width/2, height/2 + 10 + i*28));
  pop();
}

// ── Input ─────────────────────────────────────────────────────────────────────
function mousePressed() {
  SFX.init();
  if (mouseButton === LEFT && (gameState === 'playing' || gameState === 'bossroom'))
    player.shoot(playerBullets);
}

function mouseClicked() {
  // ── Difficulty selection on start screen ──────────────────────────────────
  if (gameState === 'start') {
    // Matches _DBW/_DBH/_DBGAP/_DBX0/_DBY in drawStartScreen
    // barY = ty + 3*(cardH+cardGap) + 16 = 132 + 3*96 + 16 = 436  →  _DBY = barY+11 = 447
    let dbW = 108, dbH = 30, dbGap = 10, dbY = 447, dbX0 = 134; // lx=36 + label≈98 = 134
    let keys = ['easy', 'normal', 'hard'];
    for (let i = 0; i < 3; i++) {
      let bx = dbX0 + i * (dbW + dbGap);
      if (mouseX >= bx && mouseX <= bx + dbW && mouseY >= dbY && mouseY <= dbY + dbH) {
        difficulty = keys[i];
        return;
      }
    }
  }

  // ── Upgrade shop card selection ───────────────────────────────────────────
  if (gameState === 'shop') {
    let rects = getShopCardRects();
    for (let i = 0; i < rects.length && i < shopUpgrades.length; i++) {
      let r = rects[i];
      if (mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h) {
        applyUpgrade(shopUpgrades[i]);
        return;
      }
    }
  }
}

function keyPressed() {
  SFX.init();
  if (keyCode === ENTER) {
    if (gameState === 'start')                                { SFX.startMusic(); initGame(); }
    else if (gameState === 'gameover' || gameState === 'win') { SFX.startMusic(); initGame(); }
  }
  if (key === 'p' || key === 'P') {
    if (gameState === 'playing' || gameState === 'bossroom') { prevState = gameState; gameState = 'paused'; }
    else if (gameState === 'paused')                         { gameState = prevState; }
  }
  if ((key === 'r' || key === 'R') && (gameState === 'playing' || gameState === 'bossroom')) {
    player.startReload();
    SFX.reload();
  }
  if (key === 'o' || key === 'O')
    Vehicle.debug = !Vehicle.debug;
  if (key === 'm' || key === 'M') {
    let m = SFX.toggleMute();
    spawnNotification(m ? 'SON COUPÉ' : 'SON ACTIVÉ', createVector(width / 2, height / 2));
  }
}
