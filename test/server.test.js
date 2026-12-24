const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const WebSocket = require('ws');
const { startServer, waitFor } = require('./helpers');

let server;
before(async () => { server = await startServer(); });
after(() => server.stop());

/** A bare WebSocket connection that records what the server sends. */
async function connect() {
    const ws = new WebSocket(server.url.replace('http', 'ws'));
    const received = [];
    ws.on('message', raw => received.push(JSON.parse(raw)));
    await new Promise((resolve, reject) => ws.once('open', resolve).once('error', reject));
    return {
        ws,
        received,
        send: (type, data) => ws.send(JSON.stringify({ type, data })),
        next: type => waitFor(() => received.find(msg => msg.type === type), `message ${type}`),
        types: () => received.map(msg => msg.type),
    };
}

async function startRoom(settings = { boardSize: 9, timerSeconds: 30, isTestMode: false }) {
    const [host, guest] = await Promise.all([connect(), connect()]);
    host.send('host', settings);
    const { data } = await host.next('hosted');
    guest.send('join', { code: data.code });
    await Promise.all([host.next('start'), guest.next('start')]);
    return { host, guest, code: data.code };
}

/** Everything sent before this has been handled once the marker message arrives. */
async function flush(from, to) {
    const seen = to.received.length;
    from.send('draw_done', {});
    await waitFor(() => to.received.slice(seen).some(msg => msg.type === 'draw_done'), 'flush');
}

for (const [name, payload] of Object.entries({
    'null': 'null',
    'a number': '5',
    'an array': '[]',
    'broken JSON': '{',
    'host without data': '{"type":"host"}',
    'join without data': '{"type":"join"}',
    'an inherited property name as type': '{"type":"constructor","data":{}}',
    'an oversized message': JSON.stringify({ type: 'move', data: 'x'.repeat(20000) }),
})) {
    test(`survives ${name}`, async () => {
        const { ws } = await connect();
        ws.on('error', () => {});
        ws.send(payload);
        const { host } = await startRoom();
        assert.ok(host.types().includes('start'));
        assert.ok(server.isRunning());
        ws.terminate();
    });
}

test('survives an invalid WebSocket frame', async () => {
    const request = http.request(server.url, {
        headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': 13, 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==' },
    });
    request.end();
    const socket = await new Promise(resolve => request.once('upgrade', (res, upgraded) => resolve(upgraded)));
    socket.on('error', () => {});
    socket.write(Buffer.from([0xff, 0xff, 0xff, 0xff]));
    await new Promise(resolve => socket.resume().once('close', resolve));
    await startRoom();
    assert.ok(server.isRunning());
});

test('both players get the same settings and the same first draw turn', async () => {
    const { host, guest } = await startRoom({ boardSize: 13, timerSeconds: 300, captureGoal: 20, isTestMode: false });
    const [a, b] = [(await host.next('start')).data, (await guest.next('start')).data];
    assert.equal(a.color, 1);
    assert.equal(b.color, 2);
    assert.deepEqual({ ...a, color: 0 }, { ...b, color: 0 });
    assert.equal(a.boardSize, 13);
    assert.equal(a.timerSeconds, 300);
    assert.equal(a.captureGoal, 20);
    assert.ok(a.firstDrawAt >= 5 && a.firstDrawAt <= 15);
});

test('unknown room settings fall back to the defaults', async () => {
    const { host } = await startRoom({ boardSize: 1000, timerSeconds: 'soon', captureGoal: -1 });
    const { data } = await host.next('start');
    assert.equal(data.boardSize, 19);
    assert.equal(data.timerSeconds, 60);
    assert.equal(data.captureGoal, 0);
});

test('refuses unknown rooms, full rooms and mismatched modes', async () => {
    const { code } = await startRoom();
    const host = await connect();
    host.send('host', { isTestMode: true });
    const testRoom = (await host.next('hosted')).data.code;

    for (const [data, message] of [[{ code: 'nope' }, 'room_not_found'], [{ code }, 'room_full'], [{ code: testRoom }, 'mode_mismatch']]) {
        const client = await connect();
        client.send('join', data);
        assert.equal((await client.next('error')).data.message, message);
    }
});

test('forwards valid messages, reduced to the fields it knows', async () => {
    const { host, guest } = await startRoom();
    host.send('move', { x: 3, y: 4, evil: '<script>' });
    host.send('skill', { skill: 'flash_move', history: [{ x: 1, y: 2, z: 3 }, { x: 4, y: 5 }] });
    host.send('game_state_sync', { maxSkillTier: 2, roundsSinceLastTierUpgrade: 0 });
    await flush(host, guest);
    assert.deepEqual(guest.received.slice(1, -1), [
        { type: 'move', data: { x: 3, y: 4 } },
        { type: 'skill', data: { skill: 'flash_move', history: [{ x: 1, y: 2 }, { x: 4, y: 5 }] } },
        { type: 'game_state_sync', data: { maxSkillTier: 2, roundsSinceLastTierUpgrade: 0 } },
    ]);
});

test('drops invalid messages', async () => {
    const { host, guest } = await startRoom();
    host.send('move', { x: 9, y: 0 });
    host.send('move', { x: '1', y: 0 });
    host.send('skill', { skill: '<img src=x onerror=alert(1)>' });
    host.send('skill', { skill: 'dust_stone', history: [] });
    host.send('skill_pick', { player: 1, skillId: '<b>' });
    host.send('skill_pick', { player: 2, skillId: 'dust_stone' }); // Not their own hand
    host.send('timeout', { loser: 3 });
    host.send('start', { color: 1 });
    await flush(host, guest);
    assert.deepEqual(guest.types(), ['start', 'draw_done']);
});

test('a rematch starts once both players have asked for it', async () => {
    const { host, guest } = await startRoom();
    host.send('rematch', {});
    await guest.next('rematch_requested');
    assert.equal(guest.types().filter(type => type === 'start').length, 1);
    guest.send('rematch', {});
    await waitFor(() => [host, guest].every(c => c.types().filter(type => type === 'start').length === 2), 'second start');
});

test('tells the other player when someone leaves', async () => {
    const { host, guest } = await startRoom();
    guest.ws.close();
    await host.next('opponent_left');
});
