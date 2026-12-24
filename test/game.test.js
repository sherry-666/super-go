const { test, before, after, beforeEach, afterEach, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { BLACK, WHITE, Client, startServer, waitFor } = require('./helpers');

let server, game;
before(async () => {
    server = await startServer();
    game = await Client.open(server.url);
});
after(() => {
    game.close();
    server.stop();
});
beforeEach(() => {
    game.errors.length = 0;
    game.startLocalGame();
});
afterEach(() => assert.deepEqual(game.errors, []));

describe('basic rules', () => {
    test('captures a surrounded stone', () => {
        game.setBoard([
            '. X . .',
            'X O . .',
            '. X . .',
        ]);
        game.clickBoard(2, 1);
        assert.equal(game.stone(1, 1), 0);
        assert.equal(game.get('captures[BLACK]'), 1);
        assert.equal(game.get('currentPlayer'), WHITE);
    });

    test('forbids suicide, but not when it captures', () => {
        game.setBoard([
            '. O . .',
            'O . . .',
        ]);
        game.clickBoard(0, 0);
        assert.equal(game.stone(0, 0), 0);
        assert.equal(game.get('currentPlayer'), BLACK);

        game.setBoard([
            '. O X .',
            'O X . .',
            'X . . .',
        ]);
        game.clickBoard(0, 0);
        assert.deepEqual(game.boardRows().slice(0, 3), ['X.X......', '.X.......', 'X........']);
    });

    test('forbids retaking a ko at once', () => {
        game.setBoard([
            '. X O .',
            'X O . O',
            '. X O .',
        ]);
        game.clickBoard(2, 1); // Black takes
        assert.equal(game.stone(1, 1), 0);
        game.clickBoard(1, 1); // White may not take back yet
        assert.equal(game.stone(1, 1), 0);
        assert.equal(game.get('currentPlayer'), WHITE);
        game.clickBoard(7, 7);
        game.clickBoard(7, 5);
        game.clickBoard(1, 1); // Now they may
        assert.equal(game.stone(1, 1), WHITE);
        assert.equal(game.stone(2, 1), 0);
    });

    test('logs coordinates as printed on the board, skipping I', () => {
        game.clickBoard(8, 0);
        assert.match(game.log().at(-1), /J9/);
    });

    test('two passes lead to scoring, resuming restarts the clock', () => {
        game.startLocalGame({ timer: 60 });
        for (let i = 0; i < 2; i++) {
            game.click('#btn-pass');
            game.confirm();
        }
        assert.equal(game.get('gamePhase'), 'scoring');
        assert.equal(game.get('moveTimerIntervalId !== null'), false);
        game.click('#btn-resume-game');
        assert.equal(game.get('gamePhase'), 'playing');
        assert.equal(game.get('moveTimerIntervalId !== null'), true);
    });

    test('a finished game takes no more moves', () => {
        game.clickBoard(4, 4);
        game.click('#btn-resign');
        game.confirm();
        assert.equal(game.get('gamePhase'), 'finished');
        game.clickBoard(5, 5);
        assert.equal(game.stone(5, 5), 0);
    });
});

describe('squatter', () => {
    const SQUATTERS = [[3, 3], [4, 3], [3, 4], [4, 4]];
    /** White owns a Squatter at D6-E5 with only (3, 2) left as a liberty. */
    function placeSquatter() {
        game.setBoard([
            '. . . . . . .',
            '. . . . . . .',
            '. . . . X . .',
            '. . X O O X .',
            '. . X O O X .',
            '. . . X X . .',
        ]);
        game.run(`
            skillManager.activeEffects.squatters = ${JSON.stringify(SQUATTERS.map(([x, y]) => ({ x, y, color: WHITE })))};
            skillManager.activeEffects.giantStones = [{ x: 3, y: 3, color: WHITE, isSquatter: true }];
        `);
    }

    for (const [skill, ...targets] of [
        ['dust_stone', [3, 3]],
        ['dust_stone_medium', [3, 3]],
        ['dust_stone_large', [2, 2]],
        ['dust_stone_giant', [2, 2]],
        ['dust_stone_annihilation', [2, 2]],
        ['illegal_construction', [3, 3]],
        ['double_tap', [3, 1], [3, 2]],
        ['triple_kill', [3, 2], [8, 8], [8, 6]],
        ['triple_salvo', [3, 0], [3, 2]],
        ['penta_kill', [3, 2], [8, 8], [8, 6], [8, 4], [8, 2]],
        ['excuse_me', [2, 3], [3, 3]],
        ['coming_through', [2, 2]],
    ]) {
        test(`survives ${skill}`, async () => {
            placeSquatter();
            game.give(BLACK, skill);
            const button = game.$(`.skill-btn[data-skill-id="${skill}"]`);
            if (!button.disabled) await game.useSkill(skill, ...targets);
            SQUATTERS.forEach(([x, y]) => assert.equal(game.stone(x, y), WHITE));
            assert.equal(game.get('skillManager.activeEffects.squatters.length'), 4);
        });
    }

    test('survives a normal capture, the stones connected to it do not', () => {
        placeSquatter();
        game.run('board[3][2] = WHITE; board[2][2] = BLACK');
        game.clickBoard(3, 1);
        assert.equal(game.stone(3, 2), 0);
        SQUATTERS.forEach(([x, y]) => assert.equal(game.stone(x, y), WHITE));
        assert.equal(game.get('captures[BLACK]'), 1);
    });

    test('its owner may fill the last liberty', () => {
        placeSquatter();
        game.run('board[3][1] = BLACK; board[2][2] = BLACK; currentPlayer = WHITE');
        game.clickBoard(3, 2);
        assert.equal(game.stone(3, 2), WHITE);
    });

    test('survives an exploding trap', () => {
        placeSquatter();
        game.setBoard(['', '. . . . . . O', '. . . . . O X']);
        game.run('board[7][2] = 0; skillManager.activeEffects.surpriseStones.push({ x: 5, y: 2, owner: WHITE }); board[5][3] = BLACK; board[5][1] = BLACK');
        game.run('board[4][2] = BLACK; captureAround([{ x: 5, y: 1 }], BLACK)');
        assert.equal(game.stone(5, 2), 0);
        assert.equal(game.stone(5, 3), 0); // Blown up
        SQUATTERS.forEach(([x, y]) => assert.equal(game.stone(x, y), WHITE));
    });
});

describe('skills', () => {
    test('area removal counts each stone as a prisoner of the other colour', async () => {
        game.setBoard([
            'X X O',
            'X O X',
        ]);
        game.give(BLACK, 'dust_stone_large');
        await game.useSkill('dust_stone_large', [0, 0]);
        assert.deepEqual(game.get('captures'), { 1: 2, 2: 4 });
    });

    for (const [skill, endsTurn] of [
        ['dust_stone', false],
        ['dust_stone_medium', true],
        ['dust_stone_large', true],
        ['dust_stone_giant', true],
        ['dust_stone_annihilation', false],
    ]) {
        test(`${skill} ${endsTurn ? 'ends the turn' : 'leaves you your move'}`, async () => {
            game.setBoard(['O']);
            game.give(BLACK, skill);
            await game.useSkill(skill, [0, 0]);
            assert.equal(game.stone(0, 0), 0);
            assert.equal(game.get('currentPlayer'), endsTurn ? WHITE : BLACK);
        });
    }

    test('taking back your own stone makes no prisoner', async () => {
        game.setBoard(['X']);
        game.give(BLACK, 'yoink');
        await game.useSkill('yoink', [0, 0]);
        assert.equal(game.stone(0, 0), 0);
        assert.deepEqual(game.get('captures'), { 1: 0, 2: 0 });
    });

    test('Esc during the animation does not give the card back', async () => {
        game.give(BLACK, 'penta_kill');
        game.click('.skill-btn[data-skill-id="penta_kill"]');
        [0, 2, 4, 6].forEach(x => game.clickBoard(x, 0));
        game.clickBoard(8, 0);
        game.press('Escape');
        await game.settled();
        assert.equal(game.boardRows()[0], 'X.X.X.X.X');
        assert.deepEqual(game.get('skillManager.playerHands[BLACK]'), []);
        assert.equal(game.get('currentPlayer'), WHITE);
    });

    test('starting a new game during the animation leaves the new board alone', async () => {
        game.give(BLACK, 'penta_kill');
        game.click('.skill-btn[data-skill-id="penta_kill"]');
        [0, 2, 4, 6, 8].forEach(x => game.clickBoard(x, 0));
        game.startLocalGame();
        await new Promise(resolve => setTimeout(resolve, 60));
        assert.ok(game.boardRows().every(row => row === '.........'));
        assert.equal(game.get('currentPlayer'), BLACK);
        assert.deepEqual(game.log(), []);
    });

    test('Surprise captures like a normal stone', async () => {
        game.setBoard([
            '. X . .',
            'X O . .',
            '. X . .',
        ]);
        game.give(BLACK, 'surprise');
        await game.useSkill('surprise', [2, 1]);
        assert.equal(game.stone(1, 1), 0);
        assert.equal(game.get('captures[BLACK]'), 1);
    });

    test('Surprise must be a legal move', () => {
        game.setBoard([
            '. O',
            'O .',
        ]);
        game.give(BLACK, 'surprise');
        game.click('.skill-btn[data-skill-id="surprise"]');
        game.clickBoard(0, 0);
        assert.equal(game.stone(0, 0), 0);
    });

    test('a captured trap blows up its surroundings, once', () => {
        game.setBoard([
            '. O . .',
            'O X . .',
            '. O . .',
        ]);
        game.run('skillManager.activeEffects.surpriseStones.push({ x: 1, y: 1, owner: BLACK }); currentPlayer = WHITE');
        game.clickBoard(2, 1);
        assert.deepEqual(game.boardRows().slice(0, 3), ['.........', '.........', '.........']);
        assert.deepEqual(game.get('captures'), { 1: 4, 2: 1 });
        assert.deepEqual(game.get('skillManager.activeEffects.surpriseStones'), []);
    });

    test('a trap goes wherever its stone goes', async () => {
        game.setBoard(['X']);
        game.run('skillManager.activeEffects.surpriseStones.push({ x: 0, y: 0, owner: BLACK })');
        game.give(BLACK, 'flash_move');
        await game.useSkill('flash_move', [0, 0], [2, 2]);
        assert.deepEqual(game.get('skillManager.activeEffects.surpriseStones'), [{ x: 2, y: 2, owner: BLACK }]);
        game.run('removeStone(2, 2)');
        assert.deepEqual(game.get('skillManager.activeEffects.surpriseStones'), []);
    });

    test('stepping on a Void Stone costs the turn and restarts the clock', () => {
        game.startLocalGame({ timer: 60 });
        game.run('skillManager.activeEffects.voidStones.push({ x: 4, y: 4, owner: WHITE }); moveDeadline = Date.now() + 5000; tickMoveTimer()');
        assert.equal(game.get('moveTimeLeft'), 5);
        game.clickBoard(4, 4);
        assert.equal(game.stone(4, 4), WHITE);
        assert.equal(game.get('currentPlayer'), WHITE);
        assert.equal(game.get('moveTimeLeft'), 60);
    });

    test('a Void Stone without liberties takes nothing else with it', () => {
        game.setBoard([
            'X X . O',
            'O O O .',
        ]);
        game.run('skillManager.activeEffects.voidStones.push({ x: 2, y: 0, owner: BLACK }); currentPlayer = WHITE');
        game.clickBoard(2, 0);
        assert.deepEqual(game.boardRows().slice(0, 2), ['XX.O.....', 'OOO......']);
    });

    test('Oops never slips onto a forbidden point', () => {
        for (let i = 0; i < 40; i++) {
            game.startLocalGame();
            game.run(`
                skillManager.activeEffects.oops = BLACK;
                squareCells(3, 3, 3).filter(c => !(c.x === 3 && c.y === 3) && !(c.x === 4 && c.y === 4))
                    .forEach(c => skillManager.activeEffects.underConstruction.push({ ...c, duration: 3, owner: WHITE }));
            `);
            game.clickBoard(4, 4);
            assert.equal(game.stone(3, 3), BLACK);
        }
    });

    test('Flash Move stays out of construction sites', () => {
        game.setBoard(['X']);
        game.run('skillManager.activeEffects.underConstruction.push({ x: 1, y: 1, duration: 3, owner: WHITE })');
        assert.equal(game.get("skillManager.skills.flash_move.isValidTarget(1, 1, 2, [{ x: 0, y: 0 }])"), false);
        assert.equal(game.get("skillManager.skills.flash_move.isValidTarget(1, 0, 2, [{ x: 0, y: 0 }])"), true);
    });

    test('an unused ADHD stone expires with the turn', async () => {
        game.give(BLACK, 'adhd');
        await game.useSkill('adhd');
        assert.deepEqual(game.get('skillManager.activeEffects.extraMoves'), { 1: 1, 2: 1 });
        game.click('#btn-pass');
        game.confirm();
        assert.deepEqual(game.get('skillManager.activeEffects.extraMoves'), { 1: 0, 2: 1 });
    });

    test('ADHD gives both players one extra stone', async () => {
        game.give(BLACK, 'adhd');
        await game.useSkill('adhd');
        game.clickBoard(0, 0);
        game.clickBoard(1, 0);
        assert.equal(game.get('currentPlayer'), WHITE);
        game.clickBoard(0, 8);
        game.clickBoard(1, 8);
        assert.equal(game.get('currentPlayer'), BLACK);
        assert.deepEqual([game.boardRows()[0], game.boardRows()[8]], ['XX.......', 'OO.......']);
    });

    test('losing a turn to the fog is not a pass', async () => {
        game.setBoard(['O']);
        game.run('skillManager.activeEffects.blindfolds.push({ x: 0, y: 0, size: 3, duration: 5, owner: WHITE }); consecutivePasses = 1');
        game.clickBoard(0, 0);
        assert.equal(game.get('currentPlayer'), WHITE);
        assert.equal(game.get('gamePhase'), 'playing');
        assert.equal(game.get('consecutivePasses'), 0);
    });

    test('Copycat repeats the opponent\'s last skill and is used up', async () => {
        game.setBoard(['X O']);
        game.give(BLACK, 'yoink');
        game.give(WHITE, 'copycat');
        await game.useSkill('yoink', [0, 0]);
        game.clickBoard(5, 5);
        game.click('.skill-btn[data-skill-id="copycat"]');
        assert.equal(game.get('skillManager.activeSkill.id'), 'yoink');
        game.click('.skill-btn[data-skill-id="copycat"]'); // Clicking again cancels
        assert.equal(game.get('skillManager.activeSkill'), null);
        await game.useSkill('copycat', [1, 0]);
        assert.equal(game.stone(1, 0), 0);
        assert.deepEqual(game.get('skillManager.playerHands[WHITE]'), []);
    });
});

describe('growing skills', () => {
    test('Soul Reaper stops at the highest tier and starts over in a new game', () => {
        game.give(BLACK, 'soul_reaper_1');
        game.run('skillManager.feedSoulReaper(BLACK, 95)');
        assert.deepEqual(game.get('skillManager.playerHands[BLACK]'), ['soul_reaper_5']);
        game.startLocalGame();
        assert.deepEqual(game.get('skillManager.soulReaperLevel'), { 1: 1, 2: 1 });
        assert.deepEqual(game.get('skillManager.soulReaperCaptures'), { 1: 0, 2: 0 });
    });

    test('KO Hunter announces its own upgrade', () => {
        game.give(BLACK, 'ko_hunter_1');
        game.run('skillManager.upgradeKOHunter(BLACK)');
        assert.match(game.log().at(-1), /劫掠者/);
        assert.deepEqual(game.get('skillManager.playerHands[BLACK]'), ['ko_hunter_2']);
    });

    test('Gambler can be converted into a skill of its own tier', async () => {
        game.give(BLACK, 'gambler_3');
        game.click('.skill-btn[data-skill-id="gambler_3"]');
        game.click('#btn-gambler-convert');
        const offered = [...game.window.document.querySelectorAll('#gambler-conversion-pool .draw-card')].map(card => card.dataset.skillId);
        assert.equal(offered.length, 2);
        offered.forEach(id => assert.equal(game.get(`skillManager.skills.${id}.tier`), 3));
        game.click('#gambler-conversion-pool .draw-card');
        await game.settled();
        assert.deepEqual(game.get('skillManager.playerHands[BLACK]'), [offered[0]]);
        assert.equal(game.isVisible('#gambler-modal'), false);
    });
});

describe('draw rounds', () => {
    const optionsSeen = tier => new Set(Array.from({ length: 200 }, () =>
        game.get(`skillManager.getDrawOptions(BLACK, 3, ${tier})`)).flat());

    test('Gambler, KO Hunter and Soul Reaper can be drawn as tier 1 cards', () => {
        const seen = optionsSeen(1);
        ['gambler_1', 'ko_hunter_1', 'soul_reaper_1'].forEach(id => assert.ok(seen.has(id), id));
        assert.ok(![...optionsSeen(2)].some(id => /^(gambler|ko_hunter|soul_reaper)_/.test(id)));
    });

    test('Void Realm is only offered where it fits', () => {
        const tier = game.get('skillManager.skills.void_realm.tier');
        assert.ok(!optionsSeen(tier).has('void_realm'));
        game.startLocalGame({ size: 13 });
        assert.ok(optionsSeen(tier).has('void_realm'));
    });

    test('black picks, then white, and only then does the clock run', async () => {
        game.startLocalGame({ timer: 30 });
        game.run('nextDrawAt = 1');
        game.clickBoard(4, 4);
        for (const player of [BLACK, WHITE]) {
            await waitFor(() => game.isVisible('#skill-draw-modal') && game.$('#skill-draw-modal').dataset.drawPlayer === String(player), 'draw modal');
            assert.equal(game.get('moveTimerIntervalId'), null);
            game.click('#draw-cards .draw-card');
        }
        await waitFor(() => game.get('gamePhase') === 'playing', 'draw round to end');
        assert.equal(game.get('skillManager.playerHands[BLACK].length'), 1);
        assert.equal(game.get('skillManager.playerHands[WHITE].length'), 1);
        assert.equal(game.get('moveTimerIntervalId !== null'), true);
    });

    test('with a clock, a card is picked for a player who takes too long', async () => {
        game.startLocalGame({ timer: 30 });
        game.run('nextDrawAt = 1');
        game.clickBoard(4, 4);
        const now = game.window.Date.now;
        game.window.Date.now = () => now() + 31000;
        await waitFor(() => game.get('skillManager.playerHands[BLACK].length') === 1, 'automatic pick');
        game.window.Date.now = now;
    });

    test('an open draw modal does not survive leaving the game', () => {
        game.run('nextDrawAt = 1');
        game.clickBoard(4, 4);
        assert.ok(game.isVisible('#skill-draw-modal'));
        game.click('#btn-return-lobby');
        assert.ok(!game.isVisible('#skill-draw-modal'));
    });

    test('cards keep their tier when the language changes', () => {
        game.run('nextDrawAt = Infinity; beginDrawRound(4)');
        game.click('#lang-toggle');
        const tiers = [...game.window.document.querySelectorAll('#draw-cards .draw-card-tier')].map(el => el.textContent);
        game.click('#lang-toggle');
        assert.deepEqual(tiers, ['Tier 4', 'Tier 4', 'Tier 4']);
    });
});

// The checklist in .clauderc, so that a new skill can't be added halfway
describe('every skill is fully integrated', () => {
    test('class, metadata, texts and instructions', () => {
        const skills = game.get(`Object.fromEntries(Object.values(skillManager.skills).map(s =>
            [s.id, { nameKey: s.nameKey, descKey: s.descKey, tier: s.tier, steps: s.getTotalSteps() }]))`);
        const meta = game.get('skillMeta');
        const steps = game.get('stepMsgs');
        const texts = game.get('translations');
        assert.deepEqual(Object.keys(skills).sort(), Object.keys(meta).sort());
        for (const [id, skill] of Object.entries(skills)) {
            const { nameKey, descKey, tier } = skill;
            assert.deepEqual({ nameKey: meta[id].nameKey, descKey: meta[id].descKey, tier: meta[id].tier }, { nameKey, descKey, tier }, id);
            assert.equal((steps[id] || []).length, skill.steps, `instructions for ${id}`);
            for (const key of [nameKey, descKey, ...(steps[id] || [])]) {
                assert.ok(texts.en[key] && texts.zh[key], `text ${key}`);
            }
        }
    });

    test('both languages have the same texts', () => {
        const { en, zh } = game.get('translations');
        assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
    });

    test('every skill file is loaded by the page', () => {
        const root = path.join(__dirname, '..');
        const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
        fs.readdirSync(path.join(root, 'skills')).forEach(file => assert.ok(html.includes(`"skills/${file}"`), file));
    });
});

describe('visual effects', () => {
    const runningEffects = () => game.get('visualEffects.length');
    /** Lets every running effect reach its end and draws the frame after it. */
    const finishEffects = () => game.run('visualEffects.forEach(effect => { effect.start -= 10000; }); drawBoard()');

    for (const [skill, ...targets] of [
        ['dust_stone', [1, 1]],
        ['dust_stone_medium', [0, 0]],
        ['dust_stone_large', [0, 0]],
        ['dust_stone_giant', [0, 0]],
        ['dust_stone_annihilation', [0, 0]],
        ['penta_kill', [2, 1], [8, 8], [8, 6], [8, 4], [6, 8]],
        ['coming_through', [1, 1]],
    ]) {
        test(`${skill} shows one without holding up the game`, async () => {
            game.setBoard(['. X .', 'X O .', '. X .']);
            game.give(BLACK, skill);
            await game.useSkill(skill, ...targets);
            assert.notEqual(game.stone(1, 1), WHITE); // The board doesn't wait for the show
            assert.ok(runningEffects() > 0);
            game.run('[0, 0.5, 1].forEach(p => visualEffects.forEach(effect => effect.draw(p)))');
            finishEffects();
            assert.equal(runningEffects(), 0);
        });
    }

    test('a stone stays hidden until it has landed', async () => {
        game.give(BLACK, 'coming_through');
        await game.useSkill('coming_through', [2, 2]);
        assert.deepEqual(game.get('[...updateVisualEffects()]').sort(), ['2,2', '2,3', '3,2', '3,3']);
        finishEffects();
        assert.deepEqual(game.get('[...updateVisualEffects()]'), []);
    });

    test('the empty skill panel only disappears once the effect is over', async () => {
        const isPanelShown = () => game.$('.skill-panel').style.display !== 'none';
        game.give(BLACK, 'dust_stone_large');
        await game.useSkill('dust_stone_large', [0, 0]);
        assert.ok(isPanelShown());
        finishEffects(); // Drawn by something else than the animation loop, e.g. a mouse move
        await waitFor(() => !isPanelShown());
    });

    test('a giant stone without liberties breaks', async () => {
        game.setBoard(['. . X', '. . X', 'X X .']);
        game.run('currentPlayer = WHITE');
        game.give(WHITE, 'coming_through');
        await game.useSkill('coming_through', [0, 0]);
        assert.equal(game.stone(0, 0), 0);
        finishEffects();
        assert.equal(runningEffects(), 0);
    });

    test('a new game starts without leftovers', async () => {
        game.give(BLACK, 'dust_stone_giant');
        await game.useSkill('dust_stone_giant', [0, 0]);
        game.startLocalGame();
        assert.equal(runningEffects(), 0);
    });

    test('nothing flashes or shakes for players who prefer reduced motion', () => {
        game.run(`
            window.matchMedia = () => ({ matches: true });
            canvas.parentElement.animate = () => { throw new Error('The board was shaken'); };
            shakeBoard(10);
            flashBoard('#fff');
        `);
        assert.equal(runningEffects(), 0);
    });
});

describe('capture race', () => {
    beforeEach(() => game.startLocalGame({ goal: 10 }));
    const setCaptures = (black, white) => game.run(`captures = { 1: ${black}, 2: ${white} }; updateUI()`);
    const result = async () => {
        await waitFor(() => game.isVisible('#game-over-modal'), 'result');
        return game.text('#modal-score');
    };

    test('shows the goal next to the captures', () => {
        assert.match(game.text('#player-black .captures'), /0 \/ 10$/);
        assert.ok(!game.isVisible('#btn-territory'));
        assert.ok(game.log().some(line => line.includes('10')));
        game.startLocalGame();
        assert.match(game.text('#player-black .captures'), /0$/);
        assert.ok(game.isVisible('#btn-territory'));
    });

    test('is won by the move that reaches the goal', async () => {
        game.setBoard(['. X .', 'X O .', '. X .']);
        setCaptures(8, 9);
        game.clickBoard(2, 1);
        assert.equal(game.get('gamePhase'), 'playing'); // Only the ninth
        game.setBoard(['. X .', 'X O .', '. X .']);
        game.run('currentPlayer = BLACK; board[2][1] = EMPTY; nextDrawAt = 0');
        game.clickBoard(2, 1);
        assert.equal(game.get('gamePhase'), 'finished'); // No draw round any more
        assert.ok(!game.isVisible('#game-over-modal')); // The board stays in view for a moment
        assert.match(await result(), new RegExp(game.get("t('winsByCaptures', { winner: t('black'), goal: 10 })")));
        game.clickBoard(5, 5);
        assert.equal(game.stone(5, 5), 0);
    });

    test('is won in the middle of a turn by a skill', async () => {
        game.setBoard(['O . .']);
        setCaptures(9, 0);
        game.give(BLACK, 'dust_stone');
        await game.useSkill('dust_stone', [0, 0]);
        assert.equal(game.get('gamePhase'), 'finished');
        await result();
    });

    test('stones a player blows up themselves count for the opponent', async () => {
        game.setBoard(['X O .']);
        setCaptures(0, 9);
        game.give(BLACK, 'dust_stone_medium');
        await game.useSkill('dust_stone_medium', [0, 0]);
        assert.match(await result(), new RegExp(game.get("t('white')") + '.*' + game.get("t('winsByCaptures', { winner: '', goal: 10 })")));
    });

    test('goes on after a tie until someone leads', async () => {
        game.setBoard(['O X X', 'O O X', '. . .']);
        setCaptures(8, 8);
        game.give(BLACK, 'dust_stone_large');
        await game.useSkill('dust_stone_large', [0, 0]);
        assert.deepEqual(game.get('captures'), { 1: 11, 2: 11 });
        assert.equal(game.get('gamePhase'), 'playing');
        assert.ok(game.log().includes(game.get("t('captureRaceTied')")));
        game.setBoard(['X . .', 'O . .']);
        game.run('currentPlayer = BLACK');
        game.clickBoard(1, 1);
        assert.equal(game.log().filter(line => line === game.get("t('captureRaceTied')")).length, 1);
        game.clickBoard(1, 0);
        assert.equal(game.get('gamePhase'), 'finished');
        await result();
    });

    for (const [black, white, key, winner] of [[4, 2, 'winsByMoreCaptures', 'black'], [2, 4, 'winsByMoreCaptures', 'white'], [3, 3, 'captureRaceDraw', '']]) {
        test(`two passes at ${black}:${white} end it without scoring`, async () => {
            setCaptures(black, white);
            game.click('#btn-pass');
            assert.equal(game.text('#confirm-modal-body'), game.get("t('confirmPassRace')"));
            game.confirm();
            game.click('#btn-pass');
            game.confirm();
            assert.equal(game.get('gamePhase'), 'finished');
            assert.ok((await result()).includes(game.get(`t('${key}', { winner: '${winner}' && t('${winner}') })`)));
        });
    }

    test('the goal stays the same when playing again, and a stale result never shows up', async () => {
        setCaptures(10, 0);
        game.run('continueGame()');
        game.run('returnToLobby()');
        game.click('#btn-play-local');
        await new Promise(resolve => setTimeout(resolve, 100));
        assert.ok(!game.isVisible('#game-over-modal'));
        setCaptures(10, 0);
        game.run('continueGame()');
        await result();
        game.click('#btn-play-again');
        assert.equal(game.get('captureGoal'), 10);
        assert.deepEqual(game.get('captures'), { 1: 0, 2: 0 });
    });

    test('a classic game never ends by captures', () => {
        game.startLocalGame();
        setCaptures(200, 0);
        game.clickBoard(0, 0);
        assert.equal(game.get('gamePhase'), 'playing');
    });
});
