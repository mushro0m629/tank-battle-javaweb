const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const levelEl = document.getElementById("level");
const timeEl = document.getElementById("time");
const scoreForm = document.getElementById("scoreForm");
const leaderboardEl = document.getElementById("leaderboard");
const contextPath = window.APP_CONTEXT || "";

const keys = new Set();
let game = null;
let animationId = 0;
let config = {
    mapWidth: 960,
    mapHeight: 560,
    maxEnemyCount: 7,
    playerLives: 3
};

const walls = [
    rect(170, 95, 44, 180),
    rect(410, 0, 48, 160),
    rect(646, 120, 150, 44),
    rect(310, 360, 250, 44),
    rect(780, 318, 44, 150)
];

function rect(x, y, w, h) {
    return {x, y, w, h};
}

function tank(x, y, color, enemy = false) {
    return {
        x,
        y,
        w: 36,
        h: 36,
        speed: enemy ? 1.3 : 2.7,
        color,
        dir: enemy ? "down" : "up",
        reload: 0,
        enemy,
        aiTick: 0
    };
}

function resetGame() {
    game = {
        running: true,
        ended: false,
        score: 0,
        lives: config.playerLives,
        level: 1,
        startedAt: Date.now(),
        player: tank(60, config.mapHeight - 70, "#69c58f"),
        enemies: [],
        bullets: [],
        explosions: []
    };
    spawnEnemies(4);
    overlay.classList.add("hidden");
    startBtn.textContent = "重新开始";
    scoreForm.querySelector("button").disabled = true;
}

function spawnEnemies(count) {
    while (game.enemies.length < Math.min(config.maxEnemyCount, count)) {
        const x = 80 + Math.random() * (config.mapWidth - 140);
        const y = 40 + Math.random() * 120;
        const candidate = tank(x, y, "#e86452", true);
        if (!collidesAny(candidate, [game.player, ...walls, ...game.enemies])) {
            game.enemies.push(candidate);
        }
    }
}

function loop() {
    update();
    draw();
    animationId = requestAnimationFrame(loop);
}

function update() {
    if (!game || !game.running) {
        return;
    }
    updatePlayer();
    updateEnemies();
    updateBullets();
    updateExplosions();
    game.level = 1 + Math.floor(game.score / 250);
    spawnEnemies(4 + game.level);
    updateHud();
}

function updatePlayer() {
    const player = game.player;
    const old = {...player};
    let moved = false;
    if (keys.has("ArrowUp") || keys.has("w")) {
        player.y -= player.speed;
        player.dir = "up";
        moved = true;
    }
    if (keys.has("ArrowDown") || keys.has("s")) {
        player.y += player.speed;
        player.dir = "down";
        moved = true;
    }
    if (keys.has("ArrowLeft") || keys.has("a")) {
        player.x -= player.speed;
        player.dir = "left";
        moved = true;
    }
    if (keys.has("ArrowRight") || keys.has("d")) {
        player.x += player.speed;
        player.dir = "right";
        moved = true;
    }
    if (moved && invalidTankPosition(player)) {
        Object.assign(player, old);
    }
    player.reload = Math.max(0, player.reload - 1);
}

function updateEnemies() {
    for (const enemy of game.enemies) {
        const old = {...enemy};
        enemy.aiTick -= 1;
        if (enemy.aiTick <= 0) {
            enemy.dir = ["up", "down", "left", "right"][Math.floor(Math.random() * 4)];
            enemy.aiTick = 30 + Math.random() * 70;
        }
        moveInDirection(enemy, enemy.speed + game.level * 0.08);
        if (invalidTankPosition(enemy) || collides(enemy, game.player)) {
            Object.assign(enemy, old);
            enemy.aiTick = 0;
        }
        enemy.reload = Math.max(0, enemy.reload - 1);
        if (enemy.reload === 0 && Math.random() < 0.012 + game.level * 0.002) {
            fire(enemy);
        }
    }
}

function moveInDirection(body, speed) {
    if (body.dir === "up") body.y -= speed;
    if (body.dir === "down") body.y += speed;
    if (body.dir === "left") body.x -= speed;
    if (body.dir === "right") body.x += speed;
}

function updateBullets() {
    for (const bullet of game.bullets) {
        moveInDirection(bullet, bullet.speed);
        bullet.ttl -= 1;
    }
    for (const bullet of game.bullets) {
        if (bullet.dead) continue;
        if (outOfBounds(bullet) || walls.some(wall => collides(bullet, wall))) {
            bullet.dead = true;
            boom(bullet.x, bullet.y, "#f3c451");
            continue;
        }
        if (bullet.owner === "player") {
            const enemy = game.enemies.find(item => collides(bullet, item));
            if (enemy) {
                bullet.dead = true;
                game.enemies = game.enemies.filter(item => item !== enemy);
                game.score += 100;
                boom(enemy.x + 18, enemy.y + 18, "#e86452");
            }
        } else if (collides(bullet, game.player)) {
            bullet.dead = true;
            game.lives -= 1;
            boom(game.player.x + 18, game.player.y + 18, "#69c58f");
            game.player.x = 60;
            game.player.y = config.mapHeight - 70;
            if (game.lives <= 0) {
                endGame();
            }
        }
    }
    game.bullets = game.bullets.filter(bullet => !bullet.dead && bullet.ttl > 0);
}

function updateExplosions() {
    for (const explosion of game.explosions) {
        explosion.life -= 1;
        explosion.radius += 0.7;
    }
    game.explosions = game.explosions.filter(explosion => explosion.life > 0);
}

function fire(shooter) {
    if (shooter.reload > 0) return;
    const muzzle = muzzlePoint(shooter);
    game.bullets.push({
        x: muzzle.x,
        y: muzzle.y,
        w: 8,
        h: 8,
        dir: shooter.dir,
        speed: shooter.enemy ? 4 : 6,
        ttl: 110,
        owner: shooter.enemy ? "enemy" : "player"
    });
    shooter.reload = shooter.enemy ? 60 : 18;
}

function muzzlePoint(shooter) {
    const cx = shooter.x + shooter.w / 2 - 4;
    const cy = shooter.y + shooter.h / 2 - 4;
    if (shooter.dir === "up") return {x: cx, y: shooter.y - 8};
    if (shooter.dir === "down") return {x: cx, y: shooter.y + shooter.h};
    if (shooter.dir === "left") return {x: shooter.x - 8, y: cy};
    return {x: shooter.x + shooter.w, y: cy};
}

function endGame() {
    game.running = false;
    game.ended = true;
    overlay.classList.remove("hidden");
    overlay.querySelector("h2").textContent = "战斗结束";
    overlay.querySelector("p").textContent = `最终得分 ${game.score}，点击按钮可再来一局。`;
    scoreForm.querySelector("button").disabled = false;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    for (const wall of walls) drawWall(wall);
    if (!game) return;
    drawTank(game.player);
    for (const enemy of game.enemies) drawTank(enemy);
    for (const bullet of game.bullets) drawBullet(bullet);
    for (const explosion of game.explosions) drawExplosion(explosion);
}

function drawGrid() {
    ctx.fillStyle = "#1b211b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawWall(wall) {
    ctx.fillStyle = "#6a6152";
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.strokeStyle = "#3d382f";
    ctx.strokeRect(wall.x + 3, wall.y + 3, wall.w - 6, wall.h - 6);
}

function drawTank(body) {
    ctx.save();
    ctx.translate(body.x + body.w / 2, body.y + body.h / 2);
    ctx.rotate(rotation(body.dir));
    ctx.fillStyle = body.color;
    ctx.fillRect(-17, -15, 34, 30);
    ctx.fillStyle = "#111511";
    ctx.fillRect(-22, -18, 8, 36);
    ctx.fillRect(14, -18, 8, 36);
    ctx.fillStyle = "#e9e2bb";
    ctx.fillRect(-4, -22, 8, 24);
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawBullet(bullet) {
    ctx.fillStyle = bullet.owner === "player" ? "#f3c451" : "#ff8b76";
    ctx.beginPath();
    ctx.arc(bullet.x + 4, bullet.y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawExplosion(explosion) {
    ctx.strokeStyle = explosion.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
    ctx.stroke();
}

function rotation(dir) {
    if (dir === "right") return Math.PI / 2;
    if (dir === "down") return Math.PI;
    if (dir === "left") return -Math.PI / 2;
    return 0;
}

function invalidTankPosition(body) {
    return outOfBounds(body) || walls.some(wall => collides(body, wall));
}

function outOfBounds(body) {
    return body.x < 0 || body.y < 0 || body.x + body.w > config.mapWidth || body.y + body.h > config.mapHeight;
}

function collides(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function collidesAny(body, bodies) {
    return bodies.some(other => collides(body, other));
}

function boom(x, y, color) {
    game.explosions.push({x, y, color, radius: 5, life: 18});
}

function updateHud() {
    scoreEl.textContent = game.score;
    livesEl.textContent = game.lives;
    levelEl.textContent = game.level;
    timeEl.textContent = `${Math.floor((Date.now() - game.startedAt) / 1000)}s`;
}

async function loadConfig() {
    try {
        const response = await fetch(`${contextPath}/api/config`);
        config = await response.json();
        canvas.width = config.mapWidth;
        canvas.height = config.mapHeight;
        livesEl.textContent = config.playerLives;
    } catch (error) {
        console.warn("使用默认游戏配置", error);
    }
}

async function loadScores() {
    const response = await fetch(`${contextPath}/api/scores?limit=10`);
    const scores = await response.json();
    leaderboardEl.innerHTML = scores.map(item => `
        <li>
            <div class="rank-name">${escapeHtml(item.playerName)}</div>
            <div><span class="rank-score">${item.score}</span> 分 · 第 ${item.level} 关 · ${item.durationSeconds}s</div>
        </li>
    `).join("") || "<li>暂无成绩</li>";
}

async function saveScore(event) {
    event.preventDefault();
    if (!game || !game.ended) return;
    const payload = {
        playerName: document.getElementById("playerName").value || "Player",
        score: game.score,
        level: game.level,
        durationSeconds: Math.floor((Date.now() - game.startedAt) / 1000)
    };
    const response = await fetch(`${contextPath}/api/scores`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });
    if (response.ok) {
        scoreForm.querySelector("button").disabled = true;
        await loadScores();
    }
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}

document.addEventListener("keydown", event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.add(key);
    if (key === " " && game && game.running) {
        event.preventDefault();
        fire(game.player);
    }
});

document.addEventListener("keyup", event => {
    keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});

startBtn.addEventListener("click", resetGame);
scoreForm.addEventListener("submit", saveScore);

loadConfig().then(() => {
    loadScores();
    draw();
    loop();
});
