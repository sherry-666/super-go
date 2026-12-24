const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BLACK, WHITE, both, deal, inSync, startServer, startOnlineGame, waitFor } = require('./helpers');

let server;
const open = [];
before(async () => { server = await startServer(); });
after(() => {
    open.forEach(client => client.close());
    server.stop();
});

async function start(options) {
    const { black, white } = await startOnlineGame(server.url, options);
    open.push(black, white);
    return { black, white };
}

/** Starts a game without draw rounds. */
async function startQuiet(options) {
    const clients = await start(options);
    both(clients, client => client.run('nextDrawAt = Infinity'));
    return clients;
}

async function reachScoring(clients) {
    const { black, white } = clients;
    black.clickBoard(4, 4);
    await inSync(clients);
    white.clickBoard(2, 2);
    await inSync(clients);
    for (const client of [black, white]) {
        client.click('#btn-pass');
        client.confirm();
        await inSync(clients);
    }
    both(clients, client => assert.equal(client.get('gamePhase'), 'scoring'));
}

test('resigning during the opponent\'s turn loses the game', async () => {
    const clients = await startQuiet();
    clients.black.clickBoard(4, 4);
    await inSync(clients);
    clients.black.click('#btn-resign');
    clients.black.confirm();
    await waitFor(() => clients.white.isVisible('#game-over-modal'));
    both(clients, client => assert.match(client.text('#modal-score'), /^白棋/));
});

for (const [name, reach] of [
    ['a move', async ({ black }) => black.clickBoard(2, 1)],
    ['a skill', async clients => {
        deal(clients, BLACK, 'dust_stone');
        await clients.black.useSkill('dust_stone', [1, 1]);
    }],
    ['a move while the opponent is still picking a card', async clients => {
        const { black, white } = clients;
        both(clients, client => client.run('beginDrawRound(1)'));
        black.click('#draw-cards .draw-card');
        await waitFor(() => black.get('gamePhase') === 'playing' && !white.get('drawPending[BLACK]'), 'Black to pick');
        black.clickBoard(2, 1);
        assert.equal(white.get('gamePhase'), 'drawing');
    }],
]) {
    test(`a capture race is over for both sides after ${name}`, async () => {
        const clients = await startQuiet({ goal: 10 });
        both(clients, client => {
            client.setBoard(['. X .', 'X O .', '. X .']);
            client.run('captures[BLACK] = 9; drawBoard()');
        });
        await reach(clients);
        await waitFor(() => both(clients, client => client.isVisible('#game-over-modal')).every(Boolean), 'both results');
        const [a, b] = both(clients, client => client.text('#modal-score'));
        assert.equal(a, b);
        assert.ok(!clients.white.isVisible('#skill-draw-modal'));
        await inSync(clients);

        both(clients, client => client.click('#btn-play-again'));
        await waitFor(() => both(clients, client => client.get('gamePhase') === 'playing').every(Boolean), 'rematch');
        assert.deepEqual(both(clients, client => client.get('captureGoal')), [10, 10]);
    });
}

test('the opponent sees the visual effect of a skill too', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    deal(clients, BLACK, 'coming_through');
    await black.useSkill('coming_through', [2, 2]);
    await waitFor(() => white.get('visualEffects.length') > 0);
    await inSync(clients);
});

test('an area removal that ends the turn does so on both sides', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    black.clickBoard(4, 4);
    await inSync(clients);
    deal(clients, WHITE, 'dust_stone_large');
    await white.useSkill('dust_stone_large', [3, 3]);
    await waitFor(() => black.get('currentPlayer') === BLACK);
    await inSync(clients);
    both(clients, client => {
        assert.equal(client.stone(4, 4), 0);
        assert.equal(client.get('currentPlayer'), BLACK);
    });
    black.clickBoard(4, 4); // Black can go on at once
    await inSync(clients);
    assert.equal(white.stone(4, 4), BLACK);
});

test('a rematch needs both players and starts from scratch', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    deal(clients, BLACK, 'yoink');
    black.clickBoard(4, 4);
    await inSync(clients);
    white.click('#btn-resign');
    white.confirm();
    await waitFor(() => black.isVisible('#game-over-modal'));

    black.click('#btn-play-again');
    await waitFor(() => white.isVisible('#rematch-status'));
    assert.equal(black.get('gamePhase'), 'finished');
    white.click('#btn-play-again');
    await waitFor(() => both(clients, client => client.get('gamePhase') === 'playing').every(Boolean));

    await inSync(clients);
    assert.equal(black.get('turnCount'), 0);
    assert.deepEqual(black.get('skillManager.playerHands'), { 1: [], 2: [] });
    both(clients, client => assert.ok(!client.isVisible('#game-over-modal')));
    black.clickBoard(3, 3);
    await waitFor(() => white.stone(3, 3) === BLACK);
    white.clickBoard(5, 5);
    await inSync(clients);
});

test('only the player who uses Gambler gets to choose', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    deal(clients, BLACK, 'gambler_2');
    black.click('.skill-btn[data-skill-id="gambler_2"]');
    black.click('#btn-gambler-luck');
    await black.settled();
    await inSync(clients);
    assert.ok(!white.isVisible('#gambler-modal'));
    assert.equal(black.get('skillManager.playerHands[BLACK].length'), 1);
});

test('secret skills leave no trace on the opponent\'s side', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    deal(clients, BLACK, 'void_stone');
    await black.useSkill('void_stone', [2, 2]);
    await inSync(clients);
    assert.match(black.log().join(), /C7/);
    assert.deepEqual(white.log(), []);
    assert.equal(white.text('#skill-popup'), '');

    black.clickBoard(4, 4);
    await inSync(clients);
    deal(clients, WHITE, 'surprise');
    await white.useSkill('surprise', [6, 6]);
    await inSync(clients);
    assert.equal(black.log().at(-1), '白棋落子于 G3'); // Looks like any other move
});

test('stepping on a Void Stone has the same result on both sides', async () => {
    const clients = await startQuiet();
    both(clients, client => {
        client.setBoard([
            'X X . O',
            'O O O .',
        ]);
        client.run('skillManager.activeEffects.voidStones.push({ x: 2, y: 0, owner: BLACK }); currentPlayer = WHITE');
    });
    clients.white.clickBoard(2, 0);
    await waitFor(() => clients.black.get('currentPlayer') === BLACK);
    await inSync(clients);
    assert.equal(clients.black.boardRows()[0], 'XX.O.....');
});

test('ignores moves and skills the opponent has no right to make', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    /** Messages are handled in order, so once this one has arrived all earlier ones have, too. */
    const flush = async () => {
        const count = black.get('skillManager.playerHands[WHITE].length');
        white.run("gainSkill(WHITE, 'yoink')");
        await waitFor(() => black.get('skillManager.playerHands[WHITE].length') === count + 1);
    };

    white.run("wsSend('move', { x: 0, y: 0 })"); // Not White's turn
    white.run("wsSend('pass', {})");
    white.run("wsSend('skill', { skill: 'yoink', history: [{ x: 0, y: 0 }] })");
    await flush();
    assert.deepEqual(black.get('[board.flat().some(Boolean), currentPlayer, consecutivePasses]'), [false, BLACK, 0]);

    black.clickBoard(4, 4);
    await inSync(clients);
    white.run("wsSend('move', { x: 4, y: 4 })"); // Occupied
    white.run("wsSend('skill', { skill: 'dust_stone', history: [{ x: 4, y: 4 }] })"); // Not in hand
    white.run("wsSend('skill', { skill: 'yoink', history: [{ x: 4, y: 4 }] })"); // Not White's stone
    await flush();
    await inSync(clients);
    assert.equal(black.stone(4, 4), BLACK);
    assert.equal(black.get('currentPlayer'), WHITE);
});

test('the score only counts once both players accept the same marking', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    await reachScoring(clients);

    black.click('#btn-accept-score');
    await waitFor(() => white.isVisible('#scoring-status'));
    both(clients, client => assert.equal(client.get('gamePhase'), 'scoring'));
    assert.ok(black.$('#btn-accept-score').disabled);

    white.clickBoard(4, 4); // White marks Black's stone dead: Black's OK is void
    await waitFor(() => !black.$('#btn-accept-score').disabled);
    assert.ok(!white.isVisible('#scoring-status'));
    white.click('#btn-accept-score');
    await waitFor(() => black.isVisible('#scoring-status'));
    black.click('#btn-accept-score');
    await waitFor(() => both(clients, client => client.isVisible('#game-over-modal')).every(Boolean));
    assert.equal(black.text('#modal-score'), white.text('#modal-score'));
});

test('an acceptance that crosses with a new marking does not count', async () => {
    const clients = await startQuiet();
    const { black, white } = clients;
    await reachScoring(clients);
    black.click('#btn-accept-score');
    white.clickBoard(4, 4); // At the same moment
    await waitFor(() => black.get('markedDead[4][4]') && !black.$('#btn-accept-score').disabled);
    white.click('#btn-accept-score');
    await waitFor(() => black.isVisible('#scoring-status'));
    both(clients, client => assert.equal(client.get('gamePhase'), 'scoring'));
});

test('resuming from scoring restarts the clock on both sides', async () => {
    const clients = await startQuiet({ timer: 60 });
    await reachScoring(clients);
    clients.white.click('#btn-resume-game');
    await waitFor(() => clients.black.get('gamePhase') === 'playing');
    await inSync(clients);
    both(clients, client => assert.ok(client.get('moveTimerIntervalId !== null')));
});

test('during a draw round nobody\'s clock runs until they have picked', async () => {
    const clients = await startQuiet({ timer: 30 });
    const { black, white } = clients;
    both(clients, client => client.run('nextDrawAt = 1'));
    black.clickBoard(4, 4);
    await waitFor(() => both(clients, client => client.isVisible('#skill-draw-modal')).every(Boolean));

    // Black is quick, but it is White's turn and White is still choosing
    black.click('#draw-cards .draw-card');
    await waitFor(() => black.get('gamePhase') === 'playing');
    await waitFor(() => !white.get('drawPending[BLACK]'));
    both(clients, client => assert.equal(client.get('moveTimerIntervalId'), null));

    white.click('#draw-cards .draw-card');
    await waitFor(() => both(clients, client => client.get('moveTimerIntervalId !== null')).every(Boolean));
    await inSync(clients);
    both(clients, client => assert.equal(client.get('skillManager.playerHands[BLACK].length'), 1));
});

test('a player who is done picking can move while the other is still choosing', async () => {
    const clients = await startQuiet({ timer: 30 });
    const { black, white } = clients;
    both(clients, client => client.run('nextDrawAt = 1'));
    black.clickBoard(4, 4);
    await waitFor(() => white.isVisible('#skill-draw-modal'));
    white.click('#draw-cards .draw-card');
    await waitFor(() => white.get('gamePhase') === 'playing');
    white.clickBoard(3, 3);
    await waitFor(() => black.stone(3, 3) === WHITE);
    assert.ok(black.isVisible('#skill-draw-modal'));
    black.click('#draw-cards .draw-card');
    await waitFor(() => black.get('gamePhase') === 'playing');
    await inSync(clients);
    black.clickBoard(5, 5);
    await inSync(clients);
    assert.equal(white.stone(5, 5), BLACK);
});

test('running out of time ends the game for both, with the same loser', async () => {
    const clients = await startQuiet({ timer: 30 });
    clients.black.run('moveDeadline = Date.now()');
    await waitFor(() => both(clients, client => client.isVisible('#game-over-modal')).every(Boolean));
    both(clients, client => assert.match(client.text('#modal-score'), /白棋 超时胜/));
});

test('a claim that my time is up is refused while I still have some', async () => {
    const clients = await startQuiet({ timer: 60 });
    const { black, white } = clients;
    white.run("wsSend('timeout', { loser: BLACK })");
    black.clickBoard(4, 4);
    await waitFor(() => white.stone(4, 4) === BLACK);
    assert.equal(black.get('gamePhase'), 'playing');
});

test('the highest tier is raised for both players', async () => {
    const clients = await startQuiet();
    clients.black.run('roundsSinceLastTierUpgrade = 4; rollTierUpgrade()');
    await waitFor(() => clients.white.get('maxSkillTier') === 2);
});

test('when the opponent leaves, the clock stops and there is no rematch', async () => {
    const clients = await startQuiet({ timer: 60 });
    clients.white.run('returnToLobby()');
    await waitFor(() => clients.black.isVisible('#game-over-modal'));
    assert.equal(clients.black.get('moveTimerIntervalId'), null);
    assert.ok(!clients.black.isVisible('#btn-play-again'));
    assert.ok(clients.white.isVisible('#lobby-menu'));
});

test('test mode adds skills to your own hand on both sides', async () => {
    const clients = await startQuiet({ testMode: true });
    const { black, white } = clients;
    const select = white.$('#select-skill-test');
    select.value = 'dust_stone';
    select.dispatchEvent(new white.window.Event('change'));
    await waitFor(() => black.get('skillManager.playerHands[WHITE].length') === 1);
    await inSync(clients);
    assert.deepEqual(white.get('skillManager.playerHands[WHITE]'), ['dust_stone']);
});
