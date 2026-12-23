// ====================== Board Rules ======================
// Every stone that is placed, moved, captured or destroyed goes through this
// file. Skills must not write to `board` directly: these functions are what keep
// Squatters immune, trap stones in sync and prisoner counts correct.
//
// They work on the live game state (`board`, `captures`, `history`) in game.js.

function opponentOf(player) {
    return player === BLACK ? WHITE : BLACK;
}

function isInsideBoard(x, y) {
    return x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;
}

const COLUMN_LABELS = 'ABCDEFGHJKLMNOPQRST'; // Standard Go skips 'I'

/** Board coordinate as printed along the edge of the board, e.g. "K10". */
function coordLabel(x, y) {
    return `${COLUMN_LABELS[x]}${BOARD_SIZE - y}`;
}

/** The on-board cells of a size×size square whose top-left corner is (x, y). */
function squareCells(x, y, size) {
    const cells = [];
    for (let dy = 0; dy < size; dy++) {
        for (let dx = 0; dx < size; dx++) {
            if (isInsideBoard(x + dx, y + dy)) cells.push({ x: x + dx, y: y + dy });
        }
    }
    return cells;
}

function getNeighbors(x, y) {
    const neighbors = [];
    if (x > 0) neighbors.push([x - 1, y]);
    if (x < BOARD_SIZE - 1) neighbors.push([x + 1, y]);
    if (y > 0) neighbors.push([x, y - 1]);
    if (y < BOARD_SIZE - 1) neighbors.push([x, y + 1]);
    return neighbors;
}

/** Does this cell hold a Squatter stone? Those can never be removed. */
function isSquatter(x, y) {
    return skillManager.activeEffects.squatters.some(s => s.x === x && s.y === y);
}

function getGroup(x, y, currentBoard = board) {
    const color = currentBoard[x][y];
    if (color === EMPTY) return { stones: [], liberties: [], hasSquatter: false };

    const stones = [];
    const liberties = new Set();
    const visited = new Set();
    const queue = [[x, y]];
    let hasSquatter = false;

    visited.add(`${x},${y}`);

    while (queue.length > 0) {
        const [cx, cy] = queue.shift();
        stones.push([cx, cy]);

        if (isSquatter(cx, cy)) hasSquatter = true;

        for (const [nx, ny] of getNeighbors(cx, cy)) {
            const nColor = currentBoard[nx][ny];
            const nKey = `${nx},${ny}`;

            if (nColor === EMPTY) {
                liberties.add(nKey);
            } else if (nColor === color && !visited.has(nKey)) {
                visited.add(nKey);
                queue.push([nx, ny]);
            }
        }
    }

    return { stones, liberties: Array.from(liberties), hasSquatter };
}

function cloneBoard(b) {
    return b.map(row => [...row]);
}

function boardsEqual(b1, b2) {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (b1[i][j] !== b2[i][j]) return false;
        }
    }
    return true;
}

// ---------------------- Trap stones (Surprise!) ----------------------

/** Removes and returns the trap hidden under the stone at (x, y), if any. */
function takeTrap(x, y) {
    const traps = skillManager.activeEffects.surpriseStones;
    const idx = traps.findIndex(s => s.x === x && s.y === y);
    return idx === -1 ? null : traps.splice(idx, 1)[0];
}

/** Blows up the 3×3 area around each captured trap stone. */
function detonateTraps(traps) {
    traps.forEach(trap => {
        const blast = squareCells(trap.x - 1, trap.y - 1, 3);
        destroyStones(blast);
        showTrapExplosion(blast);
    });
}

// ---------------------- Removing stones ----------------------

/** Takes one stone off the board without scoring it. Returns false for empty cells and Squatters. */
function removeStone(x, y) {
    if (board[x][y] === EMPTY || isSquatter(x, y)) return false;
    board[x][y] = EMPTY;
    takeTrap(x, y);
    return true;
}

/**
 * Destroys every stone in `cells`, whoever owns it. Each becomes a prisoner of
 * the other colour, so wiping out your own stones never earns you points.
 */
function destroyStones(cells) {
    return cells.filter(({ x, y }) => {
        const color = board[x][y];
        if (!removeStone(x, y)) return false;
        captures[opponentOf(color)]++;
        return true;
    });
}

/** Captures a surrounded group. Squatter stones inside it stay on the board. */
function captureGroup(group, capturer, captured, traps) {
    group.stones.forEach(([x, y]) => {
        if (isSquatter(x, y)) return;
        const trap = takeTrap(x, y);
        if (trap) traps.push(trap);
        board[x][y] = EMPTY;
        captures[capturer]++;
        captured.push({ x, y });
    });
}

/** Captures enemy groups next to `cells` that have run out of liberties. */
function captureAround(cells, player) {
    const enemy = opponentOf(player);
    const captured = [];
    const traps = [];
    cells.forEach(({ x, y }) => {
        getNeighbors(x, y).forEach(([nx, ny]) => {
            if (board[nx][ny] !== enemy) return;
            const group = getGroup(nx, ny);
            if (group.liberties.length === 0) captureGroup(group, player, captured, traps);
        });
    });
    detonateTraps(traps);
    return captured;
}

/** Suicide rule: removes the player's own groups at `cells` if they have no liberties left. */
function removeSuicides(cells, player) {
    const removed = [];
    cells.forEach(({ x, y }) => {
        if (board[x][y] !== player) return;
        const group = getGroup(x, y);
        if (group.liberties.length > 0 || group.hasSquatter) return;
        removed.push(...destroyStones(group.stones.map(([sx, sy]) => ({ x: sx, y: sy }))));
    });
    return removed;
}

/** Resolves captures and then suicides on the whole board, after a skill has moved stones around. */
function resolveAllCaptures(player) {
    const ownStones = () => squareCells(0, 0, BOARD_SIZE).filter(({ x, y }) => board[x][y] === player);
    const captured = captureAround(ownStones(), player);
    return captured.concat(removeSuicides(ownStones(), player));
}

// ---------------------- Placing and moving stones ----------------------

/** Puts a stone on an empty cell and captures whatever it surrounds. Returns the captured cells. */
function placeStone(x, y, player) {
    board[x][y] = player;
    return captureAround([{ x, y }], player);
}

/** Drops stones on top of `cells`, crushing enemy stones underneath. Returns the number crushed. */
function crushInto(cells, player) {
    let crushed = 0;
    cells.forEach(({ x, y }) => {
        if (board[x][y] === opponentOf(player)) {
            crushed++;
            captures[player]++;
        }
        takeTrap(x, y);
        board[x][y] = player;
    });
    return crushed;
}

/** Swaps the contents of two cells. A trap travels with its stone. */
function swapCells(a, b) {
    [board[a.x][a.y], board[b.x][b.y]] = [board[b.x][b.y], board[a.x][a.y]];
    const trapA = takeTrap(a.x, a.y);
    const trapB = takeTrap(b.x, b.y);
    const traps = skillManager.activeEffects.surpriseStones;
    if (trapA) traps.push({ ...trapA, x: b.x, y: b.y });
    if (trapB) traps.push({ ...trapB, x: a.x, y: a.y });
}

// ---------------------- Move legality ----------------------

/** Plays a stone on a copy of the board and reports the result. The live game is untouched. */
function simulatePlacement(x, y, player, fromBoard = board) {
    const next = cloneBoard(fromBoard);
    next[x][y] = player;
    let capturesEnemy = false;
    getNeighbors(x, y).forEach(([nx, ny]) => {
        if (next[nx][ny] !== opponentOf(player)) return;
        const group = getGroup(nx, ny, next);
        if (group.liberties.length > 0) return;
        group.stones.forEach(([cx, cy]) => {
            if (isSquatter(cx, cy)) return;
            next[cx][cy] = EMPTY;
            capturesEnemy = true;
        });
    });
    const own = getGroup(x, y, next);
    return { board: next, isSuicide: !capturesEnemy && own.liberties.length === 0 && !own.hasSquatter };
}

/**
 * Why `player` may not place a normal stone at (x, y), or null if they may.
 * Used for local clicks and to check moves arriving from an online opponent.
 */
function getMoveError(x, y, player) {
    if (!isInsideBoard(x, y)) return 'off_board';
    if (board[x][y] !== EMPTY) return 'occupied';

    const effects = skillManager.activeEffects;
    if (effects.underConstruction.some(site => site.x === x && site.y === y)) return 'under_construction';
    if (skillManager.isPointBlockedByIllegalConstruction(x, y, player)) return 'illegal_construction';
    if (effects.voidStones.some(vs => vs.x === x && vs.y === y && vs.owner === player)) return 'own_void_stone';
    if (effects.noSlacking === player && isLowLine(x, y)) return 'no_slacking';

    // With a free neighbour and no enemy next to it, a stone can neither be suicide nor retake a ko
    const neighbors = getNeighbors(x, y).map(([nx, ny]) => board[nx][ny]);
    if (neighbors.includes(EMPTY) && !neighbors.includes(opponentOf(player))) return null;

    const result = simulatePlacement(x, y, player);
    if (result.isSuicide) return 'suicide';
    if (history.length > 0 && boardsEqual(result.board, history[history.length - 1])) return 'ko';
    return null;
}

/** Third line or below: the zone blocked by No Slacking. */
function isLowLine(x, y) {
    return x <= 2 || x >= BOARD_SIZE - 3 || y <= 2 || y >= BOARD_SIZE - 3;
}
