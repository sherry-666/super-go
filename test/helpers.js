// Runs the real server and the real page (in jsdom, with a stubbed canvas) for the tests.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const BLACK = 1;
const WHITE = 2;

async function startServer() {
    const child = spawn(process.execPath, ['server.js'], {
        cwd: path.join(__dirname, '..'),
        env: { ...process.env, PORT: '0' },
        stdio: ['ignore', 'pipe', 'inherit'],
    });
    const url = await new Promise((resolve, reject) => {
        child.once('exit', code => reject(new Error(`Server exited with code ${code}`)));
        child.stdout.on('data', chunk => {
            const match = /http:\/\/localhost:\d+/.exec(chunk);
            if (match) resolve(match[0]);
        });
    });
    return { url, isRunning: () => child.exitCode === null, stop: () => child.kill() };
}

/** Polls until `check` returns something truthy. */
async function waitFor(check, description = check.toString()) {
    const deadline = Date.now() + 5000;
    for (;;) {
        const value = await check();
        if (value) return value;
        if (Date.now() > deadline) throw new Error(`Timed out waiting for: ${description}`);
        await new Promise(resolve => setTimeout(resolve, 5));
    }
}

/** Small seeded generator, so that a failing random game can be repeated. */
function seededRandom(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
        return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
}

/** One browser tab with the game open. */
class Client {
    static async open(url, { seed = 1 } = {}) {
        const errors = [];
        const virtualConsole = new VirtualConsole();
        virtualConsole.on('jsdomError', err => errors.push(err));
        virtualConsole.on('error', (...args) => errors.push(new Error(args.map(String).join(' '))));

        // Only the page and its scripts: no web fonts, no music
        class LocalResources extends ResourceLoader {
            fetch(target, options) {
                return target.startsWith(url) && /(\/|\.js)$/.test(target) ? super.fetch(target, options) : null;
            }
        }

        const dom = await JSDOM.fromURL(url, {
            runScripts: 'dangerously',
            resources: new LocalResources(),
            pretendToBeVisual: true,
            virtualConsole,
            beforeParse(window) {
                stubBrowser(window);
                window.Math.random = seededRandom(seed);
            },
        });
        const client = new Client(dom.window, errors);
        await waitFor(() => dom.window.document.readyState === 'complete', 'page to load');
        return client;
    }

    constructor(window, errors) {
        this.window = window;
        this.errors = errors;
    }

    close() {
        this.window.close();
    }

    /** Evaluates code in the page; can see the game's top-level `let` variables. */
    run(code) {
        return this.window.eval(code);
    }

    /** Like run(), but returns a plain copy that can be compared with deepEqual. */
    get(expression) {
        const json = this.window.eval(`JSON.stringify(${expression})`);
        return json === undefined ? undefined : JSON.parse(json);
    }

    $(selector) {
        return this.window.document.querySelector(selector);
    }

    isVisible(selector) {
        return this.$(selector).closest('.hidden') === null;
    }

    text(selector) {
        return this.$(selector).textContent.trim();
    }

    log() {
        return [...this.window.document.querySelectorAll('.log-entry')].map(entry => entry.textContent);
    }

    click(selector) {
        const el = this.$(selector);
        if (!el || el.closest('.hidden') || el.disabled) throw new Error(`Can't click ${selector}`);
        el.click();
    }

    clickBoard(x, y) {
        const { cellSize, padding } = this.get('({ cellSize, padding })');
        this.$('#go-board').dispatchEvent(new this.window.MouseEvent('click', {
            clientX: padding + x * cellSize,
            clientY: padding + y * cellSize,
        }));
    }

    press(key) {
        this.window.document.dispatchEvent(new this.window.KeyboardEvent('keydown', { key }));
    }

    confirm() {
        this.click('#btn-confirm-yes');
    }

    startLocalGame({ size = 9, timer = 0, goal = 0 } = {}) {
        this.run('returnToLobby()');
        this.click(`.board-size-btn[data-size="${size}"]`);
        this.select('#timer-select', timer);
        this.select('#goal-select', goal);
        this.click('#btn-play-local');
        this.run('nextDrawAt = Infinity'); // No draw rounds unless a test asks for one
    }

    /** Picks an option of a dropdown, which has to exist. */
    select(selector, value) {
        const select = this.$(selector);
        select.value = String(value);
        assert.equal(select.value, String(value));
        select.dispatchEvent(new this.window.Event('change'));
    }

    /** Sets up a position from rows of X (black), O (white) and dots. */
    setBoard(rows) {
        rows.forEach((row, y) => [...row.replace(/ /g, '')].forEach((char, x) => {
            this.run(`board[${x}][${y}] = ${{ X: BLACK, O: WHITE }[char] || 0}`);
        }));
    }

    /** The board as rows of X, O and dots. */
    boardRows() {
        const board = this.get('board');
        return board.map((_, y) => board.map(column => '.XO'[column[y]]).join(''));
    }

    stone(x, y) {
        return this.get(`board[${x}][${y}]`);
    }

    give(player, ...skillIds) {
        skillIds.forEach(id => this.run(`skillManager.playerHands[${player}].push('${id}')`));
        this.run('updateSkillUI()');
    }

    /** Uses a skill card on the given cells and waits until it has taken effect. */
    async useSkill(skillId, ...targets) {
        this.click(`.skill-btn[data-skill-id="${skillId}"]`);
        if (this.isVisible('#confirm-modal')) this.confirm();
        for (const [x, y] of targets) {
            this.clickBoard(x, y);
            await this.settled();
        }
        await this.settled();
    }

    /** Waits for a running skill animation to finish. */
    async settled() {
        await new Promise(resolve => setTimeout(resolve, 1));
        await waitFor(() => !this.get('skillManager.isApplyingEffect'), 'skill to finish');
        await new Promise(resolve => setTimeout(resolve, 1));
    }
}

function stubBrowser(window) {
    const gradient = { addColorStop() {} };
    const context = new Proxy({}, {
        get: (target, name) => (name in target ? target[name] : () => gradient),
    });
    window.HTMLCanvasElement.prototype.getContext = () => context;
    window.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 700, height: 700 });
    window.HTMLMediaElement.prototype.play = async () => {};
    window.HTMLMediaElement.prototype.pause = () => {};
    window.console.log = () => {};
    // Skill animations and "show the picked card for a moment" pauses don't need to take real time
    const { setTimeout } = window;
    window.setTimeout = (callback, ms = 0, ...args) => setTimeout(callback, ms / 50, ...args);
}

/** Hosts and joins a game. Returns both clients; the host plays Black. */
async function startOnlineGame(url, { size = 9, timer = 0, goal = 0, testMode = false, seed = 1 } = {}) {
    const [black, white] = await Promise.all([Client.open(url, { seed }), Client.open(url, { seed: seed + 1 })]);
    [black, white].forEach(client => {
        client.$('#test-mode-toggle').checked = testMode;
        client.click('#btn-play-online');
    });

    black.run(`selectedBoardSize = ${size}`);
    black.select('#timer-select', timer);
    black.select('#goal-select', goal);
    black.click('#btn-host');
    const code = await waitFor(() => /^\d{5}$/.exec(black.text('#game-code'))?.[0], 'room code');

    white.click('#btn-join-show');
    white.$('#join-code-input').value = code;
    white.click('#btn-join-game');
    await waitFor(() => [black, white].every(client => client.isVisible('#game-container')), 'game to start');
    return { black, white };
}

/** Does something on both sides of an online game. */
function both({ black, white }, action) {
    return [action(black), action(white)];
}

/** What both players have to agree on. */
function sharedState(client) {
    return client.get(`({
        board, captures, currentPlayer, turnCount, lastMove, consecutivePasses, history, maxSkillTier, nextDrawAt,
        hands: skillManager.playerHands,
        used: skillManager.skillUsedThisTurn,
        effects: { ...skillManager.activeEffects, giantStones: [] },
        ko: [skillManager.koCaptures, skillManager.koHunterLevel],
        souls: [skillManager.soulReaperCaptures, skillManager.soulReaperLevel],
    })`);
}

/** Waits until both clients show the same game. */
async function inSync(clients, description = 'both sides to agree') {
    try {
        await waitFor(() => {
            const [a, b] = both(clients, client => JSON.stringify(sharedState(client)));
            return a === b;
        }, description);
    } catch {
        const [a, b] = both(clients, sharedState);
        assert.deepEqual(a, b, description);
    }
    both(clients, client => assert.deepEqual(client.errors, []));
}

/** Gives a player skill cards, as if they had been drawn. */
function deal(clients, player, ...skillIds) {
    both(clients, client => client.give(player, ...skillIds));
}

module.exports = { BLACK, WHITE, Client, both, deal, inSync, startServer, startOnlineGame, seededRandom, waitFor };
