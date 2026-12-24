/**
 * Visual effects drawn on top of the board.
 *
 * Effects are purely cosmetic. The board already has its final state when one
 * starts, and nothing ever waits for one: online, a skill is only sent to the
 * opponent once its applyEffect() is done, so waiting would cost them time.
 *
 * applyEffect() runs on both sides online, so an effect started there is seen
 * by both players. A secret skill must only show its effect to the caster.
 */
const visualEffects = [];

const FIRE = ['#fff6c9', '#ffd447', '#ff8a00', '#e63300', '#7a1500'];
const SAND = ['#fff1c9', '#ffc04d', '#d9761a', '#7a3d0c', '#2e1604'];
const VOID = ['#f3dcff', '#b46bff', '#6a24c4', '#2c0a5e', '#0d0020'];

// ---------------------- Engine ----------------------

/**
 * Runs `draw(p)` every frame while p goes from 0 to 1.
 * Stones in `hides` stay invisible until the effect is over, e.g. while they are still falling.
 */
function playEffect(duration, draw, { delay = 0, hides = [], isUnderStones = false } = {}) {
    visualEffects.push({ start: performance.now() + delay, duration, draw, hides, isUnderStones });
}

/** Forgets finished effects and returns the cells ("x,y") whose stones shouldn't be drawn yet. */
function updateVisualEffects() {
    const now = performance.now();
    const running = visualEffects.filter(effect => now < effect.start + effect.duration);
    visualEffects.splice(0, visualEffects.length, ...running);
    return new Set(running.flatMap(effect => effect.hides.map(({ x, y }) => `${x},${y}`)));
}

function drawVisualEffects(isUnderStones) {
    const now = performance.now();
    visualEffects.forEach(effect => {
        if (now < effect.start || effect.isUnderStones !== isUnderStones) return;
        ctx.save();
        effect.draw(Math.min(1, (now - effect.start) / effect.duration));
        ctx.restore();
    });
}

/** How long it takes until the last effect is over, in ms. */
function remainingEffectsTime() {
    return Math.max(0, ...visualEffects.map(effect => effect.start + effect.duration - performance.now()));
}

function clearVisualEffects() {
    visualEffects.length = 0;
    canvas.parentElement.getAnimations?.().forEach(animation => animation.cancel());
}

function prefersReducedMotion() {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

// ---------------------- Helpers ----------------------

const FULL_CIRCLE = 2 * Math.PI;
const easeOut = p => 1 - (1 - p) ** 3;
const randomBetween = (min, max) => min + Math.random() * (max - min);
const pickRandom = list => list[Math.floor(Math.random() * list.length)];

function cellCenter(x, y) {
    return { cx: padding + x * cellSize, cy: padding + y * cellSize };
}

/** Length unit for explosions: follows the cell size, but stays impressive on a 19×19 board. */
function blastUnit() {
    return 25 + cellSize * 0.5;
}

/** The stones that were on `before` and are gone now, with their colour. */
function stonesGoneSince(before) {
    return before.flatMap((column, x) => column
        .map((color, y) => ({ x, y, color }))
        .filter(stone => stone.color !== EMPTY && board[x][stone.y] === EMPTY));
}

// ---------------------- Building blocks ----------------------

function shakeBoard(strength, { delay = 0, duration = 400 } = {}) {
    const container = canvas.parentElement;
    if (prefersReducedMotion() || !container.animate) return;

    const reach = strength * container.clientWidth / 700;
    const steps = Math.round(duration / 35);
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
        const left = 1 - i / steps;
        const angle = Math.random() * FULL_CIRCLE;
        return {
            transform: `translate(${Math.cos(angle) * reach * left}px, ${Math.sin(angle) * reach * left}px)`
                + ` rotate(${randomBetween(-0.06, 0.06) * strength * left}deg)`
        };
    });
    container.animate(frames, { delay, duration });
}

function flashBoard(color, { delay = 0, duration = 260, strength = 0.7 } = {}) {
    if (prefersReducedMotion()) return;
    playEffect(duration, p => {
        ctx.globalAlpha = strength * (1 - p) ** 2;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, { delay });
}

function shockwave(cx, cy, radius, color, { delay = 0, duration = 450, width = 14 } = {}) {
    playEffect(duration, p => {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, width * (1 - p));
        ctx.beginPath();
        ctx.arc(cx, cy, radius * easeOut(p), 0, FULL_CIRCLE);
        ctx.stroke();
    }, { delay });
}

function burst(cx, cy, colors, { count = 20, reach = 100, size = 6, gravity = 0, delay = 0, duration = 600 } = {}) {
    const particles = Array.from({ length: count }, () => {
        const angle = Math.random() * FULL_CIRCLE;
        const distance = reach * randomBetween(0.25, 1);
        return {
            dx: Math.cos(angle) * distance,
            dy: Math.sin(angle) * distance,
            size: size * randomBetween(0.4, 1),
            color: pickRandom(colors),
            life: randomBetween(0.5, 1)
        };
    });
    playEffect(duration, p => {
        particles.forEach(({ dx, dy, size: radius, color, life }) => {
            const age = p / life;
            if (age >= 1) return;
            const travel = easeOut(age);
            ctx.globalAlpha = 1 - age * age;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(cx + dx * travel, cy + dy * travel + gravity * age * age, radius * (1 - age * 0.7), 0, FULL_CIRCLE);
            ctx.fill();
        });
    }, { delay });
}

/** Jagged cracks in the board, running outwards from a point. */
function crackBoard(cx, cy, radius, { delay = 0, duration = 1100, count = 9 } = {}) {
    const cracks = Array.from({ length: count }, (_, i) => {
        const angle = (i + randomBetween(-0.3, 0.3)) / count * FULL_CIRCLE;
        const length = radius * randomBetween(0.55, 1);
        return Array.from({ length: 6 }, (_, step) => {
            const wobble = step === 0 ? 0 : randomBetween(-0.22, 0.22);
            return {
                x: cx + Math.cos(angle + wobble) * length * step / 5,
                y: cy + Math.sin(angle + wobble) * length * step / 5
            };
        });
    });
    playEffect(duration, p => {
        const grown = Math.min(1, p / 0.12) * 5;
        ctx.globalAlpha = p < 0.5 ? 1 : 2 * (1 - p);
        ctx.strokeStyle = '#2a1200';
        ctx.lineJoin = 'round';
        cracks.forEach(points => {
            for (let i = 1; i <= grown; i++) {
                ctx.lineWidth = 6 - i;
                ctx.beginPath();
                ctx.moveTo(points[i - 1].x, points[i - 1].y);
                ctx.lineTo(points[i].x, points[i].y);
                ctx.stroke();
            }
        });
    }, { delay, isUnderStones: true });
}

/** Comic-style lines closing in on a point from all around the board. */
function speedLines(cx, cy, color, { delay = 0, duration = 420 } = {}) {
    const lines = Array.from({ length: 56 }, (_, i) => ({
        angle: (i + Math.random()) / 56 * FULL_CIRCLE,
        inner: randomBetween(0.24, 0.5),
        width: randomBetween(0.006, 0.026)
    }));
    const outer = canvas.width * 1.5;
    playEffect(duration, p => {
        ctx.globalAlpha = 0.8 * (1 - p);
        ctx.fillStyle = color;
        lines.forEach(({ angle, inner, width }) => {
            const tip = canvas.width * inner * (1 + p * 0.5);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * tip, cy + Math.sin(angle) * tip);
            ctx.lineTo(cx + Math.cos(angle - width) * outer, cy + Math.sin(angle - width) * outer);
            ctx.lineTo(cx + Math.cos(angle + width) * outer, cy + Math.sin(angle + width) * outer);
            ctx.fill();
        });
    }, { delay });
}

/** Big slanted lettering that slams onto the board next to a point. */
function slamText(text, cx, cy, size, { delay = 0, duration = 750 } = {}) {
    const x = Math.min(canvas.width - size, Math.max(size, cx));
    const y = cy > size * 1.9 ? cy - size * 1.1 : cy + size * 1.1;
    playEffect(duration, p => {
        const scale = p < 0.14 ? 2.6 - 1.6 * (p / 0.14) : 1;
        ctx.globalAlpha = p < 0.65 ? 1 : (1 - p) / 0.35;
        ctx.translate(x, y - size * 0.3 * p);
        ctx.rotate(-0.12);
        ctx.scale(scale, scale);
        ctx.font = `italic 900 ${size}px "Outfit", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = size * 0.22;
        ctx.strokeStyle = '#3b0500';
        ctx.strokeText(text, 0, 0);
        const fill = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
        fill.addColorStop(0, '#fff6a8');
        fill.addColorStop(0.5, '#ffb300');
        fill.addColorStop(1, '#ff3d00');
        ctx.fillStyle = fill;
        ctx.fillText(text, 0, 0);
    }, { delay });
}

/**
 * Breaks stones to pieces, flying away from (cx, cy). They stay whole until
 * `delay` is over. `radius` is given for a giant stone.
 */
function shatterStones(stones, { cx = null, cy = null, delay = 0, radius = cellSize * 0.45 } = {}) {
    const reach = blastUnit() * 1.8;
    stones.forEach(stone => {
        const center = stone.cx === undefined ? cellCenter(stone.x, stone.y) : stone;
        const pieces = Array.from({ length: 8 }, (_, i) => {
            const angle = (i + 0.5) / 8 * FULL_CIRCLE;
            const isCentral = cx === null || Math.hypot(center.cx - cx, center.cy - cy) < 1;
            const blast = isCentral ? angle : Math.atan2(center.cy - cy, center.cx - cx);
            const distance = reach * randomBetween(0.5, 1.2);
            return {
                angle,
                dx: (Math.cos(angle) * 0.6 + Math.cos(blast)) * distance,
                dy: (Math.sin(angle) * 0.6 + Math.sin(blast)) * distance,
                spin: randomBetween(-7, 7)
            };
        });
        if (delay > 0) playEffect(delay, () => paintStone(center.cx, center.cy, radius, stone.color));
        playEffect(700, p => {
            const travel = easeOut(p);
            ctx.globalAlpha = 1 - p * p;
            ctx.fillStyle = stone.color === BLACK ? '#1c1c1c' : '#f2f2f2';
            ctx.strokeStyle = stone.color === BLACK ? '#777' : '#8d8d8d';
            ctx.lineWidth = 1.5;
            pieces.forEach(({ angle, dx, dy, spin }) => {
                ctx.save();
                ctx.translate(
                    center.cx + Math.cos(angle) * radius * 0.5 + dx * travel,
                    center.cy + Math.sin(angle) * radius * 0.5 + dy * travel + reach * 0.5 * p * p
                );
                ctx.rotate(angle + spin * p);
                ctx.scale(1 - p * 0.4, 1 - p * 0.4);
                ctx.beginPath();
                ctx.moveTo(-radius * 0.5, 0);
                ctx.lineTo(radius * 0.4, -radius * 0.38);
                ctx.lineTo(radius * 0.5, radius * 0.3);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            });
        }, { delay });
    });
}

/** A flame trailing behind (x, y), pointing along the unit vector (dirX, dirY). */
function drawFlame(x, y, dirX, dirY, radius, length) {
    [[FIRE[3], 1.3, 1], [FIRE[2], 1, 0.75], [FIRE[1], 0.65, 0.5], [FIRE[0], 0.35, 0.3]].forEach(([color, width, reach]) => {
        const r = radius * width;
        const tip = length * reach * randomBetween(0.85, 1.1);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, FULL_CIRCLE);
        ctx.moveTo(x - dirY * r, y + dirX * r);
        ctx.lineTo(x + dirX * tip, y + dirY * tip);
        ctx.lineTo(x + dirY * r, y - dirX * r);
        ctx.fill();
    });
}

// ---------------------- Dust & Stones ----------------------

/**
 * A whirlwind over a size×size square (top-left corner x, y) that carries off
 * the stones in it. Returns how long it takes, in ms.
 */
function playDustStorm(x, y, size, stones) {
    const isVoid = size >= 5;
    const colors = isVoid ? VOID : SAND;
    const cx = padding + (x + (size - 1) / 2) * cellSize;
    const cy = padding + (y + (size - 1) / 2) * cellSize;
    const radius = cellSize * size / 2 + blastUnit();
    const duration = 750 + size * 110;
    const finale = duration * 0.72;

    const bands = Array.from({ length: 14 + size * 4 }, () => ({
        distance: randomBetween(0.1, 1.15),
        start: Math.random() * FULL_CIRCLE,
        length: randomBetween(0.7, 2.2),
        turns: randomBetween(1.6, 3),
        width: randomBetween(0.03, 0.12),
        color: pickRandom(colors)
    }));
    const grains = Array.from({ length: 40 + size * 24 }, () => ({
        distance: randomBetween(0.1, 1.5),
        start: Math.random() * FULL_CIRCLE,
        turns: randomBetween(1.5, 4),
        size: randomBetween(1.5, 5),
        color: pickRandom(colors)
    }));
    const debris = stones.map(stone => {
        const center = cellCenter(stone.x, stone.y);
        return {
            color: stone.color,
            distance: Math.hypot(center.cx - cx, center.cy - cy),
            angle: Math.atan2(center.cy - cy, center.cx - cx),
            escape: randomBetween(1.1, 1.9)
        };
    });

    playEffect(duration, p => {
        const strength = Math.min(1, p / 0.12) * Math.min(1, (1 - p) / 0.3);
        const spin = p ** 1.4 * FULL_CIRCLE;

        const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.25);
        haze.addColorStop(0, isVoid ? 'rgba(8, 0, 20, 0.95)' : 'rgba(38, 17, 2, 0.95)');
        haze.addColorStop(0.7, isVoid ? 'rgba(60, 15, 120, 0.6)' : 'rgba(150, 80, 18, 0.7)');
        haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = strength;
        ctx.fillStyle = haze;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.25, 0, FULL_CIRCLE);
        ctx.fill();

        ctx.lineCap = 'round';
        bands.forEach(band => {
            const angle = band.start + spin * band.turns;
            ctx.globalAlpha = strength * 0.9;
            ctx.strokeStyle = band.color;
            ctx.lineWidth = Math.max(2, radius * band.width);
            ctx.beginPath();
            ctx.arc(cx, cy, radius * band.distance * (0.6 + 0.5 * p), angle, angle + band.length);
            ctx.stroke();
        });

        debris.forEach(({ color, distance, angle, escape }) => {
            // First sucked in, then hurled out towards the viewer
            const pull = Math.min(1, p / 0.45);
            const fling = Math.max(0, (p - 0.45) / 0.55);
            const reach = distance * (1 - 0.55 * pull) + (radius * 0.3 * pull) + radius * escape * fling ** 1.6;
            const turned = angle + spin * 2.2;
            ctx.globalAlpha = 1 - fling ** 2;
            paintStone(cx + Math.cos(turned) * reach, cy + Math.sin(turned) * reach,
                cellSize * 0.45 * (1 - 0.15 * pull + 1.3 * fling), color);
        });

        grains.forEach(grain => {
            const angle = grain.start + spin * grain.turns;
            const distance = radius * grain.distance * (0.5 + 0.9 * p);
            ctx.globalAlpha = strength;
            ctx.fillStyle = grain.color;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, grain.size, 0, FULL_CIRCLE);
            ctx.fill();
        });
    });

    shakeBoard(1.5 + size * 1.7, { duration: finale });
    playSkillSound('whoosh');

    burst(cx, cy, colors, { count: 10 + size * 10, reach: radius * 1.9, size: 4 + size, delay: finale, duration: 550 });
    shockwave(cx, cy, radius * 1.8, colors[0], { delay: finale, width: 6 + size * 3 });
    if (size >= 3) {
        shakeBoard(size * 2.6, { delay: finale, duration: 450 });
        speedLines(cx, cy, colors[2], { delay: finale });
        playSkillSound('boom', finale);
    }
    if (isVoid) flashBoard('#e9ccff', { delay: finale });
    return duration;
}

// ---------------------- Penta Kill ----------------------

const METEOR_FALL = 190; // ms

/** One of five stones coming down as a meteor, each hitting harder than the one before. */
function playMeteor(stone, index, color, capturedStones) {
    const { cx, cy } = cellCenter(stone.x, stone.y);
    const unit = blastUnit();
    const radius = cellSize * 0.45;
    const power = 1 + index * 0.25;
    const isFinale = index === 4;
    const dirX = 0.6;
    const dirY = -0.8;

    playEffect(METEOR_FALL, p => {
        const height = unit * 9 * (1 - p * p);
        const x = cx + dirX * height;
        const y = cy + dirY * height;
        ctx.strokeStyle = FIRE[3];
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * (1 + 2.5 * (1 - p)), 0, FULL_CIRCLE);
        ctx.stroke();
        drawFlame(x, y, dirX, dirY, radius * 1.15 * power ** 0.5, unit * (3 + power * 1.5));
        paintStone(x, y, radius * (1.7 - 0.7 * p), color);
    }, { hides: [stone] });

    const delay = METEOR_FALL;
    shatterStones(capturedStones, { cx, cy, delay });
    crackBoard(cx, cy, unit * 1.5 * power, { delay });
    burst(cx, cy, FIRE, { count: Math.round(22 * power), reach: unit * 2 * power, size: 7 * power, gravity: unit * 0.4, delay });
    shockwave(cx, cy, unit * 2 * power, FIRE[2], { delay, width: 10 * power });
    shakeBoard(isFinale ? 17 : 4 + index * 2, { delay, duration: isFinale ? 650 : 220 });
    slamText(isFinale ? '×5!!' : `×${index + 1}`, cx, cy, unit * (isFinale ? 2 : 0.75 + index * 0.12), {
        delay,
        duration: isFinale ? 1300 : 750
    });
    playSkillSound('boom', delay);

    if (isFinale) {
        speedLines(cx, cy, '#c21f00', { delay, duration: 550 });
        flashBoard('#fff2c0', { delay });
        shockwave(cx, cy, canvas.width * 0.8, FIRE[1], { delay: delay + 60, duration: 700, width: 26 });
    }
}

// ---------------------- Coming Through ----------------------

const GIANT_FALL = 230; // ms

/** A 2×2 stone dropping from the sky. `before` is the board as it was. */
function playGiantLanding(cells, color, before) {
    const { cx: left, cy: top } = cellCenter(cells[0].x, cells[0].y);
    const cx = left + cellSize / 2;
    const cy = top + cellSize / 2;
    const unit = blastUnit();
    const radius = cellSize - 2;

    // Whatever lay here stays in sight until it is hit
    const underneath = cells.map(({ x, y }) => ({ x, y, color: before[x][y] })).filter(stone => stone.color !== EMPTY);
    const own = underneath.filter(stone => stone.color === color);
    const crushed = underneath.filter(stone => stone.color !== color);
    playEffect(GIANT_FALL, () => own.forEach(stone => {
        const center = cellCenter(stone.x, stone.y);
        paintStone(center.cx, center.cy, cellSize * 0.45, color);
    }));

    const delay = GIANT_FALL;
    shatterStones([...crushed, ...stonesGoneSince(before)], { cx, cy, delay });

    playEffect(GIANT_FALL, p => {
        const height = 1 - p * p;
        ctx.globalAlpha = 0.25 + 0.45 * p;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(cx, cy, radius * (0.5 + 0.6 * p), 0, FULL_CIRCLE);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, 0.35 + p);
        paintStone(cx, cy - unit * 3 * height, radius * (1 + 2 * height), color);
    }, { hides: cells });

    speedLines(cx, cy, '#2a1200', { duration: GIANT_FALL + 200 });
    crackBoard(cx, cy, unit * 3.4, { delay, count: 13, duration: 1500 });
    burst(cx, cy, SAND, { count: 60, reach: unit * 4, size: 11, delay, duration: 800 });
    burst(cx, cy, FIRE, { count: 26, reach: unit * 3, size: 6, gravity: unit, delay, duration: 700 });
    shockwave(cx, cy, unit * 4.2, '#fff4d6', { delay, width: 24 });
    shockwave(cx, cy, unit * 6, SAND[1], { delay: delay + 90, duration: 600, width: 14 });
    flashBoard('#fff4d6', { delay, strength: 0.55 });
    shakeBoard(16, { delay, duration: 600 });
    playSkillSound('boom', delay);
}

/** The giant stone had no liberties: it breaks right after its landing. */
function playGiantBreak(cells, color) {
    const { cx, cy } = cellCenter(cells[0].x, cells[0].y);
    const giant = { cx: cx + cellSize / 2, cy: cy + cellSize / 2, color };
    shatterStones([giant], { delay: GIANT_FALL, radius: cellSize - 2 });
}
