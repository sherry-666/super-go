const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
// Game messages are tiny; cap them so a client can't make the server buffer megabytes.
const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Specific route for test mode
app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/wiki', (req, res) => {
    res.sendFile(path.join(__dirname, 'wiki.html'));
});

// In-memory rooms: Map<code, { host: ws, guest: ws, ...settings }>
const rooms = new Map();

const BOARD_SIZES = [9, 13, 19];
const TIMER_OPTIONS = [0, 30, 60, 300]; // seconds; 0 = unlimited
const CAPTURE_GOALS = [0, 10, 20, 30, 50]; // prisoners needed to win; 0 = decided by points

function generateCode() {
    let code;
    do {
        code = String(Math.floor(10000 + Math.random() * 90000));
    } while (rooms.has(code));
    return code;
}

function send(ws, type, data) {
    if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type, data }));
    }
}

// ====================== Message Validation ======================
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isIntIn = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const isSkillId = (v) => typeof v === 'string' && /^[a-z0-9_]{1,40}$/.test(v);

function toPoint(v, room) {
    const max = room.boardSize - 1;
    return isObject(v) && isIntIn(v.x, 0, max) && isIntIn(v.y, 0, max) ? { x: v.x, y: v.y } : null;
}

/**
 * One entry per message a player may send to their opponent. Each returns the
 * payload to forward, rebuilt from known fields only, or null to drop it.
 */
const RELAYED_MESSAGES = {
    move: (data, room) => toPoint(data, room),
    mark_dead: (data, room) => toPoint(data, room),
    pass: (data) => ({ fog: data.fog === true }),
    resign: () => ({}),
    resume_game: () => ({}),
    draw_done: () => ({}),
    accept_score: (data) =>
        typeof data.marks === 'string' && /^[01]{0,361}$/.test(data.marks) ? { marks: data.marks } : null,
    timeout: (data) => (isIntIn(data.loser, 1, 2) ? { loser: data.loser } : null),
    skill: (data, room) => {
        if (!isSkillId(data.skill)) return null;
        if (data.history === undefined) return { skill: data.skill };
        if (!Array.isArray(data.history) || data.history.length < 1 || data.history.length > 5) return null;
        const history = data.history.map((p) => toPoint(p, room));
        return history.every(Boolean) ? { skill: data.skill, history } : null;
    },
    // Players may only add skills to their own hand
    skill_pick: (data, room, color) =>
        data.player === color && isSkillId(data.skillId) ? { player: color, skillId: data.skillId } : null,
    draw_round: (data) =>
        isIntIn(data.nextDrawAt, 0, 100000) && isIntIn(data.roundTier, 1, 5)
            ? { nextDrawAt: data.nextDrawAt, roundTier: data.roundTier }
            : null,
    game_state_sync: (data) =>
        isIntIn(data.maxSkillTier, 1, 5) && isIntIn(data.roundsSinceLastTierUpgrade, 0, 1000)
            ? { maxSkillTier: data.maxSkillTier, roundsSinceLastTierUpgrade: data.roundsSinceLastTierUpgrade }
            : null,
};

// ====================== Room Handling ======================
function startGame(room) {
    room.rematch = { host: false, guest: false };
    // Both clients must agree on when the first skill draw happens
    const settings = {
        isTestMode: room.isTestMode,
        boardSize: room.boardSize,
        timerSeconds: room.timerSeconds,
        captureGoal: room.captureGoal,
        firstDrawAt: 5 + Math.floor(Math.random() * 11), // turn 5-15
    };
    // Host is BLACK (1), Guest is WHITE (2)
    send(room.host, 'start', { color: 1, ...settings });
    send(room.guest, 'start', { color: 2, ...settings });
}

function handleHost(ws, data) {
    if (ws._roomCode) return;
    const code = generateCode();
    const room = {
        host: ws,
        guest: null,
        isTestMode: !!data.isTestMode,
        boardSize: BOARD_SIZES.includes(data.boardSize) ? data.boardSize : 19,
        timerSeconds: TIMER_OPTIONS.includes(data.timerSeconds) ? data.timerSeconds : 60,
        captureGoal: CAPTURE_GOALS.includes(data.captureGoal) ? data.captureGoal : 0,
    };
    rooms.set(code, room);
    ws._roomCode = code;
    ws._role = 'host';
    send(ws, 'hosted', { code });
    console.log(`Room ${code} created (Test Mode: ${room.isTestMode}, Board: ${room.boardSize}x${room.boardSize}, Timer: ${room.timerSeconds}s, Capture goal: ${room.captureGoal})`);
}

function handleJoin(ws, data) {
    if (ws._roomCode) return;
    const code = String(data.code);
    const room = rooms.get(code);
    if (!room) {
        send(ws, 'error', { message: 'room_not_found' });
        return;
    }
    if (room.isTestMode !== !!data.isTestMode) {
        console.log(`Room ${code} join REJECTED: Mode mismatch (Room: ${room.isTestMode}, Guest: ${!!data.isTestMode})`);
        send(ws, 'error', { message: 'mode_mismatch' });
        return;
    }
    if (room.guest) {
        send(ws, 'error', { message: 'room_full' });
        return;
    }
    room.guest = ws;
    ws._roomCode = code;
    ws._role = 'guest';
    startGame(room);
    console.log(`Room ${code}: game started (Test Mode: ${room.isTestMode}, Board: ${room.boardSize}x${room.boardSize}, Timer: ${room.timerSeconds}s, Capture goal: ${room.captureGoal})`);
}

function handleInGame(ws, type, data) {
    const room = rooms.get(ws._roomCode);
    if (!room || !room.guest) return;
    const opponent = ws._role === 'host' ? room.guest : room.host;

    if (type === 'rematch') {
        // A new game only starts once both players ask for it
        room.rematch[ws._role] = true;
        if (room.rematch.host && room.rematch.guest) {
            startGame(room);
        } else {
            send(opponent, 'rematch_requested', {});
        }
        return;
    }

    if (!Object.hasOwn(RELAYED_MESSAGES, type)) return;
    const color = ws._role === 'host' ? 1 : 2;
    const payload = RELAYED_MESSAGES[type](data, room, color);
    if (payload) send(opponent, type, payload);
}

wss.on('connection', (ws) => {
    ws._roomCode = null;
    ws._role = null; // 'host' or 'guest'

    // Without a listener, one malformed frame would throw and take down every room.
    ws.on('error', (err) => console.warn(`WebSocket error: ${err.message}`));

    ws.on('message', (raw) => {
        let msg;
        try {
            msg = JSON.parse(raw);
        } catch {
            return;
        }
        if (!isObject(msg) || typeof msg.type !== 'string') return;
        const data = isObject(msg.data) ? msg.data : {};

        if (msg.type === 'host') handleHost(ws, data);
        else if (msg.type === 'join') handleJoin(ws, data);
        else handleInGame(ws, msg.type, data);
    });

    ws.on('close', () => {
        const room = rooms.get(ws._roomCode);
        if (!room) return;
        // Notify the other player
        const opponent = ws._role === 'host' ? room.guest : room.host;
        send(opponent, 'opponent_left', {});
        rooms.delete(ws._roomCode);
        console.log(`Room ${ws._roomCode} closed`);
    });
});

server.listen(PORT, () => {
    console.log(`Go game server running at http://localhost:${server.address().port}`);
});
