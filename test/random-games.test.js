const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BLACK, both, deal, inSync, startServer, startOnlineGame, seededRandom, waitFor } = require('./helpers');

// Both clients work everything out by themselves, so any rule that isn't applied
// identically on both sides shows up as a difference sooner or later.

let server;
before(async () => { server = await startServer(); });
after(() => server.stop());

const pickFrom = (random, list) => list[Math.floor(random() * list.length)];

/** Picks random valid targets for a skill, or null if it runs into a dead end. */
function randomTargets(client, skillId, random) {
    const steps = client.get(`skillManager.getEffectiveSkill('${skillId}', currentPlayer).getTotalSteps()`);
    const history = [];
    for (let step = 1; step <= steps; step++) {
        const options = client.get(`squareCells(0, 0, BOARD_SIZE).filter(c =>
            skillManager.getEffectiveSkill('${skillId}', currentPlayer).isValidTarget(c.x, c.y, ${step}, ${JSON.stringify(history)}))`);
        if (options.length === 0) return null;
        history.push(pickFrom(random, options));
    }
    return history.map(({ x, y }) => [x, y]);
}

/** Rules that hold after every turn, whatever skills were used. */
function assertSoundBoard(client, description) {
    const problems = client.get(`[
        ...squareCells(0, 0, BOARD_SIZE).filter(({ x, y }) => board[x][y] !== EMPTY).filter(({ x, y }) => {
            const group = getGroup(x, y);
            return group.liberties.length === 0 && !group.hasSquatter;
        }).map(c => ({ ...c, problem: 'no liberties' })),
        ...skillManager.activeEffects.squatters.filter(s => board[s.x][s.y] !== s.color).map(c => ({ ...c, problem: 'squatter is gone' })),
        ...skillManager.activeEffects.surpriseStones.filter(s => board[s.x][s.y] !== s.owner).map(c => ({ ...c, problem: 'trap without stone' })),
    ]`);
    assert.deepEqual(problems, [], description);
}

async function playRandomTurn(clients, random, skillIds) {
    const client = clients[clients.black.get('currentPlayer') === BLACK ? 'black' : 'white'];
    const player = client.get('currentPlayer');
    const turn = client.get('turnCount');
    let action = '';

    if (random() < 0.6 && !client.get(`skillManager.skillUsedThisTurn[${player}]`)) {
        if (random() < 0.7) deal(clients, player, pickFrom(random, skillIds));
        const usable = client.get(`skillManager.playerHands[${player}].filter(id => skillManager.isSkillUsable(id, board, ${player}))`);
        const skillId = usable.length > 0 && pickFrom(random, usable);
        const targets = skillId && randomTargets(client, skillId, random);
        if (targets) {
            action = `${skillId} ${JSON.stringify(targets)}`;
            client.click(`.skill-btn[data-skill-id="${skillId}"]`);
            if (client.isVisible('#confirm-modal')) client.confirm();
            targets.forEach(([x, y]) => client.clickBoard(x, y));
            if (client.isVisible('#gambler-modal')) {
                client.click(random() < 0.5 && client.$('#btn-gambler-luck').style.display !== 'none' ? '#btn-gambler-luck' : '#btn-gambler-convert');
                if (client.isVisible('#gambler-conversion-pool')) client.click('#gambler-conversion-pool .draw-card');
            } else if (client.isVisible('#kohunter-modal')) {
                client.click('#kohunter-pool .draw-card');
            }
            await client.settled();
            await inSync(clients, `turn ${turn}: ${action}`);
        }
    }

    // The turn goes on with a normal move, unless the skill already ended it
    if (client.get('currentPlayer') === player && client.get('turnCount') === turn) {
        const moves = client.get(`squareCells(0, 0, BOARD_SIZE).filter(c =>
            board[c.x][c.y] === EMPTY && getMoveError(c.x, c.y, ${player}) === null)`);
        if (moves.length > 0) {
            const { x, y } = pickFrom(random, moves);
            client.clickBoard(x, y);
            action = `move ${x},${y}`;
        } else {
            both(clients, c => c.run('consecutivePasses = 0')); // Keep the game going
            client.click('#btn-pass');
            client.confirm();
            action = 'pass';
        }
        await inSync(clients, `turn ${turn}: ${action}`);
    }
    assertSoundBoard(client, `turn ${turn}: ${action}`);

    // Draw rounds happen on their own schedule
    if (clients.black.get('gamePhase') === 'drawing' || clients.white.get('gamePhase') === 'drawing') {
        await waitFor(() => both(clients, c => c.isVisible('#skill-draw-modal')).every(Boolean), 'draw modals');
        both(clients, c => c.click('#draw-cards .draw-card'));
        await waitFor(() => both(clients, c => c.get('gamePhase === "playing" && !drawPending[BLACK] && !drawPending[WHITE]')).every(Boolean), 'draw round to end');
        await inSync(clients, `draw round after turn ${turn}`);
    }
}

for (const [seed, size, turns] of [[11, 9, 150], [22, 9, 150], [33, 13, 120], [44, 19, 80]]) {
    test(`random game on ${size}×${size} stays in sync (seed ${seed})`, async () => {
        const clients = await startOnlineGame(server.url, { size, seed });
        const random = seededRandom(seed);
        const skillIds = clients.black.get('Object.values(skillManager.skills).filter(s => s.isAvailableOnBoard(BOARD_SIZE)).map(s => s.id)');
        for (let i = 0; i < turns; i++) await playRandomTurn(clients, random, skillIds);
        assert.ok(clients.black.get('turnCount') > turns / 2);
        both(clients, client => client.close());
    });
}

for (const [seed, size, goal] of [[55, 9, 10], [66, 13, 20]]) {
    test(`random race to ${goal} captures on ${size}×${size} ends the same on both sides (seed ${seed})`, async () => {
        const clients = await startOnlineGame(server.url, { size, seed, goal });
        const random = seededRandom(seed);
        const skillIds = clients.black.get('Object.values(skillManager.skills).filter(s => s.isAvailableOnBoard(BOARD_SIZE)).map(s => s.id)');
        for (let i = 0; i < 300 && clients.black.get('gamePhase') !== 'finished'; i++) await playRandomTurn(clients, random, skillIds);
        await waitFor(() => both(clients, client => client.isVisible('#game-over-modal')).every(Boolean), 'both results');
        const [a, b] = both(clients, client => client.text('#modal-score'));
        assert.equal(a, b);
        const captures = clients.black.get('Object.values(captures)');
        assert.ok(Math.max(...captures) >= goal && captures[0] !== captures[1]);
        both(clients, client => client.close());
    });
}
