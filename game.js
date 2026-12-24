window.BOARD_SIZE = 19;
let selectedBoardSize = 19;
let selectedTimerSeconds = 60; // 60s default; null = unlimited
let selectedCaptureGoal = 0;
let cellSize = 0;
let padding = 28; // Set together with cellSize in drawBoard()

// Global skill metadata for UI refresh
const skillMeta = {
    dust_stone:    { icon: '🌪️', nameKey: 'skillDustStone', descKey: 'skillDustStoneDesc', tier: SkillTier.TIER1 },
    dust_stone_medium: { icon: '🌪️', nameKey: 'skillDustStoneMedium', descKey: 'skillDustStoneMediumDesc', tier: SkillTier.TIER2 },
    dust_stone_large:  { icon: '🌪️', nameKey: 'skillDustStoneLarge',  descKey: 'skillDustStoneLargeDesc',  tier: SkillTier.TIER3 },
    dust_stone_giant:  { icon: '🌪️', nameKey: 'skillDustStoneGiant',  descKey: 'skillDustStoneGiantDesc',  tier: SkillTier.TIER4 },
    dust_stone_annihilation: { icon: '🌀', nameKey: 'skillDustStoneAnnihilation', descKey: 'skillDustStoneAnnihilationDesc', tier: SkillTier.TIER5 },
    triple_kill:   { icon: '🎯', nameKey: 'skillTripleKill',     descKey: 'skillTripleKillDesc',  tier: SkillTier.TIER4 },
    penta_kill:    { icon: '🔥', nameKey: 'skillPentaKill',      descKey: 'skillPentaKillDesc',   tier: SkillTier.TIER5 },
    copycat:       { icon: '🫦', nameKey: 'skillCopycat',       descKey: 'skillCopycatDesc',     tier: SkillTier.TIER3 },
    surprise:      { icon: '💣', nameKey: 'skillSurprise',      descKey: 'skillSurpriseDesc',    tier: SkillTier.TIER2 },
    void_stone:    { icon: '👻', nameKey: 'skillVoidStone',     descKey: 'skillVoidStoneDesc',   tier: SkillTier.TIER3 },
    under_construction: { icon: '🚧', nameKey: 'skillUnderConstruction', descKey: 'skillUnderConstructionDesc', tier: SkillTier.TIER2 },
    illegal_construction: { icon: '🏗️', nameKey: 'skillIllegalConstruction', descKey: 'skillIllegalConstructionDesc', tier: SkillTier.TIER4 },
    excuse_me:     { icon: '🤝', nameKey: 'skillExcuseMe',       descKey: 'skillExcuseMeDesc', tier: SkillTier.TIER1 },
    flash_move:    { icon: '⚡', nameKey: 'skillFlashMove',      descKey: 'skillFlashMoveDesc', tier: SkillTier.TIER1 },
    yoink:         { icon: '🤏', nameKey: 'skillYoink',          descKey: 'skillYoinkDesc', tier: SkillTier.TIER1 },
    no_slacking:   { icon: '🚫', nameKey: 'skillNoSlacking',     descKey: 'skillNoSlackingDesc', tier: SkillTier.TIER1 },
    oops:          { icon: '😜', nameKey: 'skillOops',           descKey: 'skillOopsDesc', tier: SkillTier.TIER1 },
    double_tap:    { icon: '⚔️', nameKey: 'skillDoubleTap',      descKey: 'skillDoubleTapDesc', tier: SkillTier.TIER1 },
    blindfold:     { icon: '🌫️', nameKey: 'skillBlindfold',      descKey: 'skillBlindfoldDesc', tier: SkillTier.TIER1 },
    mirage:        { icon: '🌫️', nameKey: 'skillMirage',         descKey: 'skillMirageDesc', tier: SkillTier.TIER2 },
    triple_salvo:  { icon: '🚀', nameKey: 'skillTripleSalvo',    descKey: 'skillTripleSalvoDesc', tier: SkillTier.TIER3 },
    dibs:          { icon: '☄️', nameKey: 'skillDibs',           descKey: 'skillDibsDesc', tier: SkillTier.TIER3 },
    deep_mist:     { icon: '🌪️', nameKey: 'skillDeepMist',       descKey: 'skillDeepMistDesc', tier: SkillTier.TIER3 },
    void_realm:    { icon: '🌌', nameKey: 'skillVoidRealm',      descKey: 'skillVoidRealmDesc', tier: SkillTier.TIER4 },
    coming_through:{ icon: '🚷', nameKey: 'skillComingThrough',  descKey: 'skillComingThroughDesc', tier: SkillTier.TIER4 },
    eternal_night: { icon: '🌑', nameKey: 'skillEternalNight',   descKey: 'skillEternalNightDesc', tier: SkillTier.TIER5 },
    the_squatter:  { icon: '🔒', nameKey: 'skillTheSquatter',    descKey: 'skillTheSquatterDesc', tier: SkillTier.TIER5 },
    gambler_1:     { icon: '🎲', nameKey: 'skillGambler',       descKey: 'skillGamblerDesc', tier: SkillTier.TIER1 },
    gambler_2:     { icon: '🎲', nameKey: 'skillGambler',       descKey: 'skillGamblerDesc', tier: SkillTier.TIER2 },
    gambler_3:     { icon: '🎲', nameKey: 'skillGambler',       descKey: 'skillGamblerDesc', tier: SkillTier.TIER3 },
    gambler_4:     { icon: '🎲', nameKey: 'skillGambler',       descKey: 'skillGamblerDesc', tier: SkillTier.TIER4 },
    gambler_5:     { icon: '🎲', nameKey: 'skillGambler',       descKey: 'skillGamblerDesc', tier: SkillTier.TIER5 },
    ko_hunter_1:   { icon: '🏆', nameKey: 'skillKOHunter',      descKey: 'skillKOHunterDesc', tier: SkillTier.TIER1 },
    ko_hunter_2:   { icon: '🏆', nameKey: 'skillKOHunter',      descKey: 'skillKOHunterDesc', tier: SkillTier.TIER2 },
    ko_hunter_3:   { icon: '🏆', nameKey: 'skillKOHunter',      descKey: 'skillKOHunterDesc', tier: SkillTier.TIER3 },
    ko_hunter_4:   { icon: '🏆', nameKey: 'skillKOHunter',      descKey: 'skillKOHunterDesc', tier: SkillTier.TIER4 },
    ko_hunter_5:   { icon: '🏆', nameKey: 'skillKOHunter',      descKey: 'skillKOHunterDesc', tier: SkillTier.TIER5 },
    soul_reaper_1: { icon: '💀', nameKey: 'skillSoulReaper',    descKey: 'skillSoulReaperDesc', tier: SkillTier.TIER1 },
    soul_reaper_2: { icon: '💀', nameKey: 'skillSoulReaper',    descKey: 'skillSoulReaperDesc', tier: SkillTier.TIER2 },
    soul_reaper_3: { icon: '💀', nameKey: 'skillSoulReaper',    descKey: 'skillSoulReaperDesc', tier: SkillTier.TIER3 },
    soul_reaper_4: { icon: '💀', nameKey: 'skillSoulReaper',    descKey: 'skillSoulReaperDesc', tier: SkillTier.TIER4 },
    soul_reaper_5: { icon: '💀', nameKey: 'skillSoulReaper',    descKey: 'skillSoulReaperDesc', tier: SkillTier.TIER5 },
    adhd:          { icon: '🏃‍♂️', nameKey: 'skillAdhd',          descKey: 'skillAdhdDesc', tier: SkillTier.TIER1 },
};

const KOMI = 6.5;
const DAME = 3; // neutral/ambiguous territory marker

// Music State
let musicStarted = false;
let musicEN = document.getElementById('lobby-music-en');
let musicZH = document.getElementById('lobby-music-zh');

function getActiveMusic() {
    return window.currentLang === 'zh' ? musicZH : musicEN;
}

function stopAllMusic() {
    if (musicEN) musicEN.pause();
    if (musicZH) musicZH.pause();
}

function syncLobbyMusic() {
    console.log("Syncing lobby music. CurrentLang:", window.currentLang, "MusicStarted:", musicStarted);
    if (!musicEN || !musicZH) {
        musicEN = document.getElementById('lobby-music-en');
        musicZH = document.getElementById('lobby-music-zh');
    }
    if (!musicEN || !musicZH) {
        console.error("Lobby music elements still missing!");
        return;
    }

    const lobby = document.getElementById('lobby');
    const isLobbyVisible = lobby && !lobby.classList.contains('hidden');
    
    if (!isLobbyVisible) {
        stopAllMusic();
        return;
    }

    const active = getActiveMusic();
    const inactive = window.currentLang === 'zh' ? musicEN : musicZH;
    
    // Hard stop inactive
    if (inactive) {
        inactive.pause();
        try { inactive.currentTime = 0; } catch(e) {}
    }
    
    // Play active if we can
    if (active && musicStarted) {
        console.log("Attempting to play active track:", active.id);
        const slider = document.getElementById('volume-slider');
        active.volume = slider ? slider.value : 0.5;
        
        if (active.paused) {
            active.play().then(() => {
                console.log("Playback successfully started for", active.id);
            }).catch(e => {
                console.warn("Music playback failed or blocked by policy", active.id, e);
            });
        }
    }
}

function initMusic() {
    const slider = document.getElementById('volume-slider');
    const updateVolume = () => {
        const vol = slider ? slider.value : 0.5;
        if (musicEN) musicEN.volume = vol;
        if (musicZH) musicZH.volume = vol;
    };

    if (slider) {
        slider.addEventListener('input', updateVolume);
    }
    updateVolume();

    // Auto-play workaround: start on first click
    document.addEventListener('click', () => {
        if (!musicStarted) {
            console.log("First interaction, starting music");
            musicStarted = true;
            syncLobbyMusic();
        }
    }); // Bubble phase is safer for gesture chains
}

// Initialize music
initMusic();


// Initialized flag
let gameInitialized = false;

let board = Array(window.BOARD_SIZE).fill(null).map(() => Array(window.BOARD_SIZE).fill(EMPTY));
let markedDead = Array(window.BOARD_SIZE).fill(null).map(() => Array(window.BOARD_SIZE).fill(false));
let territoryMap = Array(window.BOARD_SIZE).fill(null).map(() => Array(window.BOARD_SIZE).fill(null));
let currentPlayer = 1; // BLACK
let captures = { 1: 0, 2: 0 };
let captureGoal = 0; // The first to take this many prisoners wins. 0 = classic game, decided by points
let isCaptureRaceTied = false; // Both reached the goal at once, so the next one to lead wins
let history = [];
let consecutivePasses = 0;
let showingTerritory = false;
let gamePhase = 'playing'; // 'playing', 'drawing', 'scoring' or 'finished'
let lastMove = null; // {x, y}

// Online multiplayer state
let gameMode = 'local'; // 'local' or 'online'
let myColor = null;      // BLACK or WHITE (set in online mode)
let ws = null;           // WebSocket connection
let roomCode = null;

// Skills state
const skillManager = new SkillManager();
window.skillManager = skillManager;

// Draw round state
let turnCount = 0;
let nextDrawAt = 0;
let drawPending = { 1: false, 2: false }; // who still has to pick a card this draw round
let lastMovedColor = null; // tracks who just made the last move

// Bumped whenever a game starts or is abandoned, so leftover callbacks of the old game do nothing
let gameEpoch = 0;

// Scoring phase, online: which sides have accepted the current dead-stone marking
let scoreAccepted = { 1: false, 2: false };

// Move timer state
let moveTimerSeconds = null; // null = unlimited; set from selectedTimerSeconds at game start
let moveTimeLeft = 0;
let moveDeadline = 0;
let moveTimerIntervalId = null;
let drawTimerIntervalId = null;

const DRAW_TIME_LIMIT = 30; // seconds to pick a card, when playing with a clock
// Online, each player's own client calls their timeout. If it stays silent
// this long past the deadline (e.g. a suspended tab), the opponent may claim it.
const TIMEOUT_CLAIM_GRACE = 10;

// ====================== Canvas Setup ======================
const canvas = document.getElementById('go-board');
const ctx = canvas.getContext('2d');

// ====================== Lobby Logic ======================
function showLobbySection(id) {
    document.querySelectorAll('.lobby-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

document.querySelectorAll('.board-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.board-size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedBoardSize = parseInt(btn.dataset.size, 10);
    });
});

document.getElementById('timer-select').addEventListener('change', (e) => {
    const val = parseInt(e.target.value, 10);
    selectedTimerSeconds = val === 0 ? null : val;
});

document.getElementById('goal-select').addEventListener('change', (e) => {
    selectedCaptureGoal = parseInt(e.target.value, 10);
});

// ====================== Move Timer ======================
/** The clock only runs once the player to move has nothing left to pick. */
function isClockRunning() {
    return moveTimerSeconds !== null &&
        (gamePhase === 'playing' || gamePhase === 'drawing') &&
        !drawPending[currentPlayer];
}

function startMoveTimer() {
    clearMoveTimer();
    if (moveTimerSeconds === null) {
        updateTimerDisplay();
        return;
    }
    moveTimeLeft = moveTimerSeconds;
    updateTimerDisplay();
    if (!isClockRunning()) return;
    // Measured against the wall clock: browsers slow intervals down in background tabs
    moveDeadline = Date.now() + moveTimerSeconds * 1000;
    moveTimerIntervalId = setInterval(tickMoveTimer, 250);
}

function tickMoveTimer() {
    const msLeft = moveDeadline - Date.now();
    moveTimeLeft = Math.max(0, Math.ceil(msLeft / 1000));
    updateTimerDisplay();
    const graceMs = isMyTurn() ? 0 : TIMEOUT_CLAIM_GRACE * 1000;
    if (msLeft <= -graceMs) {
        const loser = currentPlayer;
        if (gameMode === 'online') wsSend('timeout', { loser });
        applyTimeout(loser);
    }
}

function clearMoveTimer() {
    if (moveTimerIntervalId !== null) {
        clearInterval(moveTimerIntervalId);
        moveTimerIntervalId = null;
    }
}

function updateTimerDisplay() {
    const el = document.getElementById('move-timer');
    if (!el) return;
    if (moveTimerSeconds === null) {
        el.classList.add('hidden');
        return;
    }
    el.classList.remove('hidden');
    const mins = Math.floor(moveTimeLeft / 60);
    const secs = moveTimeLeft % 60;
    el.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    el.classList.toggle('timer-warning', moveTimeLeft <= 10);
    el.classList.toggle('timer-critical', moveTimeLeft <= 5);
}

// ====================== Game End ======================
/**
 * Ends the game for good: nothing but a new game gets the board moving again.
 * With a `delay` in ms, the result only covers the board after that.
 */
function finishGame(titleKey, contentHtml, delay = 0) {
    gamePhase = 'finished';
    clearMoveTimer();
    closeAllModals();
    skillManager.cancelActiveSkill();
    updateSkillUI();
    if (delay === 0) {
        showModal(titleKey, contentHtml);
        return;
    }
    const epoch = gameEpoch;
    setTimeout(() => {
        if (epoch === gameEpoch) showModal(titleKey, contentHtml);
    }, delay);
}

/** In a capture race, ends the game once a player has taken enough prisoners. Returns whether it is over. */
function checkCaptureGoal() {
    if (captureGoal === 0 || gamePhase === 'finished') return gamePhase === 'finished';
    if (Math.max(captures[BLACK], captures[WHITE]) < captureGoal) return false;

    // Clearing an area can take both players past the goal at once
    if (captures[BLACK] === captures[WHITE]) {
        if (!isCaptureRaceTied) {
            isCaptureRaceTied = true;
            announce(t('captureRaceTied'));
        }
        return false;
    }
    finishCaptureRace('winsByCaptures');
    return true;
}

/** Ends a capture race in favour of whoever has more prisoners. */
function finishCaptureRace(winKey) {
    const lead = captures[BLACK] - captures[WHITE];
    const winner = getPlayerLabel(lead > 0 ? BLACK : WHITE);
    const result = lead === 0 ? t('captureRaceDraw') : t(winKey, { winner, goal: captureGoal });
    addLog(result, 'system');
    // Give the players a moment to see the stones that decided it come off the board
    finishGame('gameOver', `
        <p><strong>${t('black')}:</strong> ${t('captures')} ${captures[BLACK]}</p>
        <p><strong>${t('white')}:</strong> ${t('captures')} ${captures[WHITE]}</p>
        <div style="height: 15px;"></div>
        <p style="text-align: center; color: var(--board-color);"><strong>${result}</strong></p>
    `, Math.max(700, remainingEffectsTime()));
}

/** Tells both the players and the log. */
function announce(text) {
    addLog(text, 'system');
    showSkillPopup(text);
}

function applyTimeout(loser) {
    if (gamePhase === 'finished') return;
    const winner = opponentOf(loser);
    finishGame('gameOver', `<p style="text-align:center; font-size:1.1rem;">${getPlayerLabel(loser)} ${t('timedOut')}<br>${getPlayerLabel(winner)} ${t('winsTimeout')}</p>`);
}

/** Closes every dialog, including ones waiting for a pick that no longer matters. */
function closeAllModals() {
    clearDrawTimer();
    document.querySelectorAll('.modal-overlay').forEach(modal => modal.classList.add('hidden'));
}

// Check for Test Mode URL access
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.startsWith('/test')) {
        const testControl = document.querySelector('.test-mode-control');
        if (testControl) testControl.style.display = 'flex';
        // Auto-check if on /test for better UX
        const toggle = document.getElementById('test-mode-toggle');
        if (toggle) toggle.checked = true;
    }
});

document.getElementById('btn-play-local').addEventListener('click', () => {
    gameMode = 'local';
    myColor = null;
    window.BOARD_SIZE = selectedBoardSize;
    moveTimerSeconds = selectedTimerSeconds;
    captureGoal = selectedCaptureGoal;
    document.getElementById('lobby').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
    document.getElementById('online-indicator').classList.add('hidden');
    initGame();
});

document.getElementById('btn-play-online').addEventListener('click', () => {
    showLobbySection('lobby-online');
});

document.getElementById('btn-online-back').addEventListener('click', () => {
    showLobbySection('lobby-menu');
    // Ensure music is playing if it was started
    syncLobbyMusic();
});

document.getElementById('btn-host').addEventListener('click', () => {
    showLobbySection('lobby-hosting');
    connectAndHost();
});

document.getElementById('btn-host-cancel').addEventListener('click', () => {
    disconnect();
    showLobbySection('lobby-online');
});

document.getElementById('btn-join-show').addEventListener('click', () => {
    showLobbySection('lobby-join');
    document.getElementById('join-error').classList.add('hidden');
    document.getElementById('join-code-input').value = '';
    document.getElementById('join-code-input').focus();
});

document.getElementById('btn-join-back').addEventListener('click', () => {
    disconnect();
    showLobbySection('lobby-online');
});

document.getElementById('btn-join-game').addEventListener('click', () => {
    const code = document.getElementById('join-code-input').value.trim();
    if (code.length !== 5 || !/^\d{5}$/.test(code)) {
        showJoinError(t('invalidCode'));
        return;
    }
    connectAndJoin(code);
});

document.getElementById('join-code-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btn-join-game').click();
    }
});

function showJoinError(msg) {
    const el = document.getElementById('join-error');
    el.textContent = msg;
    el.classList.remove('hidden');
}

// ====================== WebSocket Connection ======================
function connectWS(callback) {
    document.getElementById('online-error').classList.add('hidden');
    disconnect(); // e.g. a second click on Join while the first attempt is still open
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new WebSocket(`${protocol}://${location.host}`);
    ws = socket;

    socket.onopen = () => callback();

    // Handle messages strictly one after another: a skill animation must be
    // over before the message that follows it is applied.
    let queue = Promise.resolve();
    const enqueue = (task) => {
        queue = queue
            .then(() => (ws === socket ? task() : undefined)) // we may have left in the meantime
            .catch(err => console.error('Failed to handle server message', err));
    };

    socket.onmessage = (event) => enqueue(() => handleServerMessage(JSON.parse(event.data)));

    socket.onclose = () => enqueue(() => {
        ws = null;
        if (gameMode === 'online') {
            handleOpponentGone('connectionLost', 'connectionLostDetail');
        } else {
            showLobbySection('lobby-online');
            document.getElementById('online-error').classList.remove('hidden');
        }
    });
}

function connectAndHost() {
    document.getElementById('game-code').textContent = '-----';
    const isTestMode = document.getElementById('test-mode-toggle').checked;
    const timerSeconds = selectedTimerSeconds === null ? 0 : selectedTimerSeconds;
    console.log(`Hosting game... Test Mode: ${isTestMode}, Board: ${selectedBoardSize}x${selectedBoardSize}, Timer: ${timerSeconds}s`);
    connectWS(() => {
        wsSend('host', { isTestMode, boardSize: selectedBoardSize, timerSeconds, captureGoal: selectedCaptureGoal });
    });
}

function connectAndJoin(code) {
    const isTestMode = document.getElementById('test-mode-toggle').checked;
    console.log(`Joining game ${code}... Test Mode: ${isTestMode}`);
    connectWS(() => {
        roomCode = code;
        wsSend('join', { code, isTestMode });
    });
}

/** Hangs up on purpose. Forgetting the socket first means its close isn't reported as a lost connection. */
function disconnect() {
    const socket = ws;
    ws = null;
    roomCode = null;
    if (socket) socket.close();
}

function wsSend(type, data) {
    if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type, data }));
    }
}

/** Can the online opponent act right now? Their own client only lets them on their turn. */
function isOpponentsMove() {
    return currentPlayer !== myColor &&
        (gamePhase === 'playing' || gamePhase === 'drawing') &&
        !drawPending[currentPlayer];
}

async function handleServerMessage(msg) {
    const { type, data } = msg;
    const opponent = myColor === BLACK ? WHITE : BLACK;

    switch (type) {
        case 'hosted':
            roomCode = data.code;
            document.getElementById('game-code').textContent = data.code;
            break;

        case 'start':
            // First game, or a rematch both players agreed to
            gameMode = 'online';
            myColor = data.color;
            window.BOARD_SIZE = data.boardSize;
            moveTimerSeconds = data.timerSeconds === 0 ? null : data.timerSeconds;
            captureGoal = data.captureGoal;
            document.getElementById('lobby').classList.add('hidden');
            document.getElementById('game-container').classList.remove('hidden');

            // Show online indicator
            document.getElementById('online-indicator').classList.remove('hidden');
            document.getElementById('online-color-label').textContent =
                myColor === BLACK ? t('youAreBlack') : t('youAreWhite');
            document.getElementById('online-code-label').textContent =
                roomCode ? `${t('room')}: ${roomCode}` : '';

            initGame(data.isTestMode, data.firstDrawAt);
            break;

        case 'error': {
            const errorKeys = { mode_mismatch: 'modeMismatch', room_not_found: 'roomNotFound', room_full: 'roomFull' };
            disconnect();
            showJoinError(t(errorKeys[data.message] || 'connectionLostDetail'));
            break;
        }

        case 'move':
            // Opponent placed a stone
            if (isOpponentsMove() && getMoveError(data.x, data.y, currentPlayer) === null) {
                applyMove(data.x, data.y);
            } else {
                console.warn('Ignored illegal move from opponent', data);
            }
            break;

        case 'pass':
            if (isOpponentsMove()) applyPass({ isFogPenalty: data.fog });
            break;

        case 'skill':
            if (isOpponentsMove()) {
                const result = await skillManager.applyRemoteSkill(data.skill, data.history);
                if (result.applied) {
                    const target = data.history ? data.history[data.history.length - 1] : { x: null, y: null };
                    if (!result.isSecret) playSkillSound('shimmer');
                    finishSkill(result.endsTurn, target.x, target.y);
                }
            }
            break;

        case 'skill_pick':
            // Opponent picked a skill. Which one stays their secret.
            if (skillManager.getSkillById(data.skillId)) {
                skillManager.addSkillToHand(opponent, data.skillId);
                addLog(t('drewGenericLabel', { player: getPlayerLabel(opponent) }), 'system');
            }
            break;

        case 'draw_round':
            // Opponent triggered a draw round — show my draw modal too
            if (gamePhase === 'playing') {
                nextDrawAt = data.nextDrawAt;
                beginDrawRound(data.roundTier);
            }
            break;

        case 'draw_done':
            completeDraw(opponent);
            break;

        case 'game_state_sync':
            maxSkillTier = data.maxSkillTier;
            roundsSinceLastTierUpgrade = data.roundsSinceLastTierUpgrade;
            addLog(t('maxTierIncreased', { tier: t(`tier${maxSkillTier}`) }), 'system');
            break;

        case 'timeout':
            // Either they ran out of time, or they claim that I did
            if (data.loser === opponent || (isMyTurn() && isClockRunning() && moveDeadline - Date.now() <= TIMEOUT_CLAIM_GRACE * 1000)) {
                applyTimeout(data.loser);
            }
            break;

        case 'resign':
            applyResign(opponent);
            break;

        case 'mark_dead':
            if (gamePhase === 'scoring') applyMarkDead(data.x, data.y);
            break;

        case 'accept_score':
            // Only counts if they were looking at the same marking as I am now
            if (gamePhase === 'scoring' && data.marks === getDeadMarks()) acceptScore(opponent);
            break;

        case 'resume_game':
            if (gamePhase === 'scoring') applyResumeGame();
            break;

        case 'rematch_requested':
            setRematchStatus('rematchRequested');
            break;

        case 'opponent_left':
            handleOpponentGone('opponentDisconnected', 'opponentLeft');
            break;
    }
}

/** The other side can't be reached any more, so neither this game nor a rematch can go on. */
function handleOpponentGone(titleKey, detailKey) {
    if (gamePhase === 'finished') {
        setRematchStatus(detailKey); // Keep the result of the finished game on screen
    } else {
        finishGame(titleKey, `<p style="text-align:center; font-size:1.2rem;">${t(detailKey)}</p>`);
    }
    document.getElementById('btn-play-again').classList.add('hidden');
}

// ====================== Game Init ======================
function initGame(onlineIsTestMode = null, onlineFirstDrawAt = null) {
    gameEpoch++;
    clearMoveTimer();
    closeAllModals();
    clearLog();
    // Strictly stop lobby music during gameplay
    stopAllMusic();

    // Game State
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(EMPTY));
    markedDead = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));
    territoryMap = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    currentPlayer = BLACK;
    captures = { [BLACK]: 0, [WHITE]: 0 };
    isCaptureRaceTied = false;
    history = [];
    consecutivePasses = 0;
    showingTerritory = false;
    lastMove = null;
    gamePhase = 'playing';
    turnCount = 0;
    maxSkillTier = 1;
    roundsSinceLastTierUpgrade = 0;
    // 5-15 turns. Online the server picks it, so both sides agree.
    nextDrawAt = onlineFirstDrawAt ?? randomDrawInterval();
    drawPending = { [BLACK]: false, [WHITE]: false };
    lastMovedColor = null;
    resetScoreAcceptance();
    resetRematchUI();
    document.getElementById('scoring-banner').classList.add('hidden');
    document.querySelector('.controls').style.display = 'flex';
    document.getElementById('btn-return-lobby').classList.remove('hidden');
    skillManager.resetAll();
    clearVisualEffects();
    const testActions = document.getElementById('test-mode-actions');

    // Check Test Mode (Online uses server truth, Local uses toggle)
    let finalTestMode = false;
    if (gameMode === 'online' && onlineIsTestMode !== null) {
        finalTestMode = onlineIsTestMode;
    } else {
        const toggle = document.getElementById('test-mode-toggle');
        finalTestMode = toggle ? toggle.checked : false;
    }
    window.isTestMode = finalTestMode;

    if (window.isTestMode || window.location.pathname.startsWith('/test')) {
        console.log("[SuperGo] Test Mode Initialized: Unhiding Add Skill button.");
        if (testActions) testActions.classList.remove('hidden');
        populateSkillDropdown();
        addLog(t('testMode') + ' ACTIVE.', 'system');
        
        // Indicate in UI
        const codeLabel = document.getElementById('online-code-label');
        if (codeLabel && gameMode === 'online') {
            codeLabel.textContent += ` [${t('testMode')}]`;
        }
    } else {
        testActions.classList.add('hidden');
    }

    hoveredCell = null;
    updateSkillUI();
    updateUI();
    const box = document.getElementById('instruction-box');
    if (box) {
        box.textContent = t('instructionPlaceholder');
        box.classList.remove('success', 'highlight');
    }
    
    // Territory doesn't count in a capture race
    document.getElementById('btn-territory').classList.toggle('hidden', captureGoal > 0);
    if (captureGoal > 0) announce(t('captureRaceStart', { goal: captureGoal }));

    // Start animation loop if not already running
    if (!window.animationLoopId) {
        animate();
    }
    // Always redraw immediately so board size changes take effect and stale canvas is cleared
    drawBoard();
    startMoveTimer();
}

// ====================== Animation ======================
function animate() {
    window.animationLoopId = requestAnimationFrame(animate);
    
    // Check if we actually need to redraw for animations
    const hasActiveFogs = skillManager && skillManager.activeEffects.blindfolds && skillManager.activeEffects.blindfolds.length > 0;
    const isTargeting = skillManager && skillManager.activeSkill;
    
    // We only redraw everything if there's movement to show
    if (hasActiveFogs || isTargeting || visualEffects.length > 0) {
        drawBoard();
    }
    if (isSkillPanelOutdated && visualEffects.length === 0) updateSkillUI();
}

// ====================== Drawing ======================
function drawBoard() {
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Leave room for a whole stone at the edge: on small boards stones are bigger than the usual margin
    padding = Math.max(28, 0.52 * width / (BOARD_SIZE - 1 + 1.04));
    cellSize = (width - 2 * padding) / (BOARD_SIZE - 1);

    // Draw lines
    ctx.strokeStyle = '#2c1a01';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(padding, padding + i * cellSize);
        ctx.lineTo(width - padding, padding + i * cellSize);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(padding + i * cellSize, padding);
        ctx.lineTo(padding + i * cellSize, height - padding);
        ctx.stroke();
    }

    // Draw star points (hoshi)
    const starPoints = BOARD_SIZE === 19 ? [3, 9, 15] : (BOARD_SIZE === 13 ? [3, 9] : [2, 6]);
    ctx.fillStyle = '#2c1a01';
    for (let i of starPoints) {
        for (let j of starPoints) {
            ctx.beginPath();
            ctx.arc(padding + i * cellSize, padding + j * cellSize, 3, 0, 2 * Math.PI);
            ctx.fill();
        }
    }

    // Draw Coordinates
    ctx.fillStyle = 'rgba(44, 26, 1, 0.7)'; // Slightly transparent for less clutter
    ctx.font = 'bold 11px "Outfit", sans-serif'; 
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < BOARD_SIZE; i++) {
        // Horizontal labels (Letters A-T) - BOTTOM ONLY
        const labelX = COLUMN_LABELS[i];
        const xPos = padding + i * cellSize;
        ctx.fillText(labelX, xPos, height - padding / 2);

        // Vertical labels (Numbers 1-19) - LEFT ONLY
        const labelY = (BOARD_SIZE - i).toString();
        const yPos = padding + i * cellSize;
        ctx.fillText(labelY, padding / 2, yPos);
    }

    // Draw stones, dead markers, territory markers, and skill highlights
    if (!board || !Array.isArray(board)) return;

    // Cache affected cells for hover to avoid repeated calls in the loop
    let affectedCells = [];
    if (skillManager && skillManager.activeSkill && hoveredCell) {
        if (skillManager.isValidTargetHover(hoveredCell.x, hoveredCell.y)) {
            affectedCells = skillManager.getAffectedCells(hoveredCell.x, hoveredCell.y);
        }
    }

    const highlightStyle = skillManager.getHighlightStyle();

    drawVisualEffects(true);

    // Track which cells to skip drawing normal stones because they are part of a giant stone
    const skipDrawing = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));

    // Stones that are still on their way down in a skill's effect
    const hiddenCells = updateVisualEffects();
    const isHidden = (x, y) => hiddenCells.has(`${x},${y}`);

    if (skillManager && skillManager.activeEffects.giantStones) {
        skillManager.activeEffects.giantStones = skillManager.activeEffects.giantStones.filter(gs => {
            // Check if the 2x2 area is still intact and belongs to the correct player
            if (gs.x + 1 < BOARD_SIZE && gs.y + 1 < BOARD_SIZE &&
                board[gs.x][gs.y] === gs.color &&
                board[gs.x+1][gs.y] === gs.color &&
                board[gs.x][gs.y+1] === gs.color &&
                board[gs.x+1][gs.y+1] === gs.color) {
                
                skipDrawing[gs.x][gs.y] = true;
                skipDrawing[gs.x+1][gs.y] = true;
                skipDrawing[gs.x][gs.y+1] = true;
                skipDrawing[gs.x+1][gs.y+1] = true;
                
                // Draw the giant stone itself
                if (!isHidden(gs.x, gs.y)) drawGiantStone(gs.x, gs.y, gs.color, gs.isSquatter);
                return true; // Keep it
            }
            return false; // Remove it, it was broken or captured
        });
    }

    // Draw under construction markers
    if (skillManager && skillManager.activeEffects.underConstruction) {
        skillManager.activeEffects.underConstruction.forEach(site => {
            const centerX = padding + site.x * cellSize;
            const centerY = padding + site.y * cellSize;
            
            ctx.save();
            ctx.fillStyle = 'rgba(255, 200, 0, 0.5)';
            ctx.fillRect(centerX - cellSize/2, centerY - cellSize/2, cellSize, cellSize);
            
            ctx.font = `${cellSize * 0.8}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🚧', centerX, centerY + 2);
            ctx.restore();
        });
    }

    // Draw illegal construction zones
    if (skillManager && skillManager.activeEffects.illegalConstructions) {
        skillManager.activeEffects.illegalConstructions.forEach(site => {
            const centerX = padding + site.x * cellSize;
            const centerY = padding + site.y * cellSize;
            
            ctx.save();
            ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
            ctx.fillRect(centerX - cellSize/2, centerY - cellSize/2, cellSize, cellSize);
            
            if (site.x === site.anchorX && site.y === site.anchorY) {
                ctx.font = `${cellSize * 1.2}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('⛔', centerX + cellSize/2, centerY + cellSize/2);
            }
            ctx.restore();
        });
    }

    for (let i = 0; i < BOARD_SIZE; i++) {
        if (!board[i] || !Array.isArray(board[i])) continue; // Defensive
        for (let j = 0; j < BOARD_SIZE; j++) {
            const stone = board[i][j];
            if (stone !== EMPTY) {
                if (!skipDrawing[i][j] && !isHidden(i, j)) {
                    drawStone(i, j, stone);
                }
                
                // New: Show sequence marker for already-selected stones in multi-step skills
                if (skillManager && skillManager.activeSkill && skillManager.skillHistory) {
                    const historyIndex = skillManager.skillHistory.findIndex(p => p.x === i && p.y === j);
                    if (historyIndex !== -1) {
                        drawSkillHighlight(i, j, { 
                            borderColor: 'rgba(255, 255, 255, 0.9)', 
                            glowColor: 'rgba(255, 255, 255, 0.6)',
                            isDotted: true 
                        });
                        ctx.save();
                        ctx.fillStyle = stone === BLACK ? 'white' : 'black';
                        ctx.font = 'bold 14px "Outfit", sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        const cx = padding + i * cellSize;
                        const cy = padding + j * cellSize;
                        ctx.fillText(historyIndex + 1, cx, cy);
                        ctx.restore();
                    }
                }

                if (markedDead && markedDead[i] && markedDead[i][j]) {
                    drawDeadMarker(i, j);
                }
                // Skill: brighter hover highlight on the specific hovered stones (AOE)
                const isAffected = affectedCells.some(c => c.x === i && c.y === j);
                if (isAffected) {
                    drawSkillHighlight(i, j, highlightStyle);
                }
            } else if (showingTerritory && territoryMap && territoryMap[i] && territoryMap[i][j] !== null) {
                drawTerritoryMarker(i, j, territoryMap[i][j]);
            } else if (stone === EMPTY) {
                // New: Show ghost stone and sequence marker for empty slots in selection history
                let inHistory = false;
                if (skillManager && skillManager.activeSkill && skillManager.skillHistory) {
                    const historyIndex = skillManager.skillHistory.findIndex(p => p.x === i && p.y === j);
                    if (historyIndex !== -1) {
                        inHistory = true;
                        ctx.save();
                        ctx.globalAlpha = 0.6;
                        drawStone(i, j, currentPlayer);
                        ctx.restore();
                        
                        ctx.save();
                        ctx.fillStyle = currentPlayer === BLACK ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)';
                        ctx.font = 'bold 14px "Outfit", sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        const cx = padding + i * cellSize;
                        const cy = padding + j * cellSize;
                        ctx.fillText(historyIndex + 1, cx, cy);
                        ctx.restore();
                    }
                }

                if (!inHistory) {
                    // Check if AOE highlight applies even to empty cells
                    const isAffected = affectedCells.some(c => c.x === i && c.y === j);
                    if (isAffected) {
                        drawSkillHighlight(i, j, highlightStyle);
                    } else if (skillManager && skillManager.activeSkill && skillManager.isValidTargetHover(i, j)) {
                        // Highlight valid empty targets with standard green
                        drawSkillValidTarget(i, j);
                    }
                }
            }
            
            // Draw No Slacking indicator Zone
            let showNoSlacking = false;
            if (skillManager.activeEffects.noSlacking !== null) {
                if (gameMode === 'online') {
                    showNoSlacking = (myColor === skillManager.activeEffects.noSlacking);
                } else {
                    showNoSlacking = (currentPlayer === skillManager.activeEffects.noSlacking);
                }
            }

            if (showNoSlacking && (i <= 2 || i >= BOARD_SIZE - 3 || j <= 2 || j >= BOARD_SIZE - 3)) {
                const cx = padding + i * cellSize;
                const cy = padding + j * cellSize;
                ctx.fillStyle = 'rgba(255, 60, 60, 0.2)'; // Red warning zone
                ctx.beginPath();
                ctx.arc(cx, cy, cellSize * 0.35, 0, 2 * Math.PI);
                ctx.fill();
            }
        }
    }

    // Below the fog, so an effect can't give away what the fog hides
    drawVisualEffects(false);

    // Draw Blindfold Fogs
    if (skillManager.activeEffects.blindfolds) {
        skillManager.activeEffects.blindfolds.forEach(fog => {
            // In online mode, the owner shouldn't see the fog
            const isOwner = (gameMode === 'online' && myColor === fog.owner);
            if (!isOwner) {
                drawFog(fog.x, fog.y, fog.size || 2);
            }
        });
    }

    // Draw last move marker (AFTER fog, so it remains visible)
    if (lastMove && !isHidden(lastMove.x, lastMove.y) && (gamePhase === 'playing' || gamePhase === 'drawing')) {
        drawLastMoveMarker(lastMove.x, lastMove.y);
    }

    // Draw void stone ghosts (only visible to owner in online mode; both see in local mode)
    if (skillManager.activeEffects.voidStones?.length > 0) {
        skillManager.activeEffects.voidStones.forEach(vs => {
            // In online mode, only show to the owner
            if (gameMode === 'online' && vs.owner !== myColor) return;

            const px = padding + vs.x * cellSize;
            const py = padding + vs.y * cellSize;
            const r = cellSize * 0.44;
            const color = vs.owner === BLACK ? 'rgba(30, 30, 30, 0.35)' : 'rgba(240, 240, 240, 0.35)';

            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            // Dashed purple border
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = 'rgba(150, 100, 255, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        });
    }

    // Draw persistent transient highlights (e.g. recent skill impacts)
    if (skillManager.transientHighlights) {
        skillManager.transientHighlights.forEach(h => {
            if (performance.now() >= h.showFrom) drawSkillHighlight(h.x, h.y, h.style);
        });
    }
}

function drawFog(x, y, gridSize = 2) {
    let fogX = padding + x * cellSize - cellSize * 0.5;
    let fogY = padding + y * cellSize - cellSize * 0.5;
    let size = cellSize * gridSize;
    
    // For full-board eternal night type fogs, cover the absolute entirety of the canvas
    if (gridSize >= BOARD_SIZE) {
        fogX = 0;
        fogY = 0;
        size = Math.max(canvas.width, canvas.height);
    }

    const centerX = fogX + size / 2;
    const centerY = fogY + size / 2;
    const time = Date.now() / 1000;

    ctx.save();
    
    if (gridSize <= 3) {
        // --- Style 1: Standard Fog (e.g. Blindfold 3x3) ---
        const pulse = Math.sin(time * 1.5) * 5;
        const driftX = Math.cos(time * 0.8) * 4;
        const driftY = Math.sin(time * 0.8) * 4;
        
        const grad = ctx.createRadialGradient(
            centerX + driftX, centerY + driftY, 0,
            centerX, centerY, (size/1.2) + pulse
        );
        grad.addColorStop(0, 'rgba(80, 80, 100, 1)'); 
        grad.addColorStop(1, 'rgba(25, 25, 35, 1)');  
        
        ctx.fillStyle = grad;
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.fillRect(fogX, fogY, size, size);

        // Dynamic Whispies/Clouds
        ctx.globalCompositeOperation = 'screen';
        for(let i = 0; i < 8; i++) {
            const speed = 0.5 + (i * 0.1);
            const orbitRadius = cellSize * 0.4;
            const angle = time * speed + (i * Math.PI / 4);
            
            const wx = centerX + Math.cos(angle) * orbitRadius * (1 + Math.sin(time * 0.5) * 0.2);
            const wy = centerY + Math.sin(angle) * orbitRadius * (1 + Math.cos(time * 0.5) * 0.2);
            const wr = cellSize * (0.5 + Math.sin(time + i) * 0.1);
            
            ctx.fillStyle = `rgba(200, 200, 220, ${0.1 + Math.sin(time * 2 + i) * 0.05})`;
            ctx.beginPath();
            ctx.arc(wx, wy, wr, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (gridSize <= 8) {
        // --- Style 2: Dense Swirling Mist (e.g. Mirage, Deep Mist) ---
        const pulse = Math.sin(time) * (size * 0.05);
        ctx.fillStyle = 'rgba(15, 18, 25, 1)';
        ctx.fillRect(fogX, fogY, size, size); // solid dark base

        const grad = ctx.createRadialGradient(
            centerX, centerY, size * 0.1,
            centerX, centerY, size * 0.6 + pulse
        );
        grad.addColorStop(0, 'rgba(40, 50, 70, 0.9)'); 
        grad.addColorStop(0.5, 'rgba(20, 25, 40, 0.95)');
        grad.addColorStop(1, 'rgba(10, 12, 18, 1)');  
        
        ctx.fillStyle = grad;
        ctx.fillRect(fogX, fogY, size, size);

        // Dense swirling layers
        ctx.globalCompositeOperation = 'screen';
        const numClouds = Math.floor(gridSize * 4); 
        for (let i = 0; i < numClouds; i++) {
            const seed = i * 13.5;
            const speed = 0.3 + (i % 3) * 0.1;
            const orbit = (cellSize * 0.5) * (1 + (i % Math.max(1, gridSize - 1)));
            const angle = time * speed + seed;
            
            const wx = centerX + Math.cos(angle) * orbit;
            // slightly elliptical orbit
            const wy = centerY + Math.sin(angle) * orbit * 0.8; 
            const wr = cellSize * (0.8 + Math.sin(time + seed) * 0.3);
            
            ctx.fillStyle = `rgba(90, 130, 180, ${0.05 + Math.sin(time + seed) * 0.02})`;
            ctx.beginPath();
            ctx.arc(wx, wy, wr, 0, Math.PI * 2);
            ctx.fill();
        }
    } else {
        // --- Style 3: Galactic Void (e.g. Void Realm, Eternal Night) ---
        const pulse = Math.sin(time * 0.5) * (size * 0.05);
        
        ctx.fillStyle = 'rgba(2, 2, 5, 1)';
        ctx.fillRect(fogX, fogY, size, size);

        // Deep space gradient
        const grad = ctx.createRadialGradient(
            centerX, centerY, size * 0.1,
            centerX, centerY, size * 0.6 + pulse
        );
        grad.addColorStop(0, 'rgba(60, 20, 100, 0.9)'); 
        grad.addColorStop(0.4, 'rgba(20, 10, 40, 0.95)'); 
        grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
        
        ctx.fillStyle = grad;
        ctx.fillRect(fogX, fogY, size, size);

        // Twinkling stars
        ctx.globalCompositeOperation = 'screen';
        // Density scales with the area of the void
        const numStars = Math.min(300, Math.floor((size * size) / 5000));
        for (let i = 0; i < numStars; i++) {
            const seed = i * 99.1;
            const sx = fogX + (Math.sin(seed * 1.1) * 0.5 + 0.5) * size;
            const sy = fogY + (Math.cos(seed * 1.3) * 0.5 + 0.5) * size;
            const twinkle = Math.max(0, Math.sin(time * (1 + i % 3) + seed));
            const sr = 1 + (i % 2) * twinkle;

            ctx.fillStyle = `rgba(200, 150, 255, ${twinkle * 0.8})`;
            ctx.beginPath();
            ctx.arc(sx, sy, sr, 0, Math.PI * 2);
            ctx.fill();
        }

        // Space vortex tendrils
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) {
            const angleOffset = i * (Math.PI * 2 / 7) + time * 0.3;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            for (let r = 0; r < size * 0.6; r += 20) {
                const a = angleOffset + r * 0.005; 
                const tx = centerX + Math.cos(a) * r;
                const ty = centerY + Math.sin(a) * r;
                ctx.lineTo(tx, ty);
            }
            ctx.strokeStyle = `rgba(90, 40, 180, 0.15)`;
            ctx.lineWidth = size * 0.05;
            ctx.stroke();
        }
    }
    
    ctx.restore();
}

function drawLastMoveMarker(x, y) {
    const cx = padding + x * cellSize;
    const cy = padding + y * cellSize;
    
    // A small white or black circle outline depending on the stone color
    const stoneColor = board[x][y];
    if (stoneColor === EMPTY) return;

    ctx.save();
    ctx.strokeStyle = stoneColor === BLACK ? 'white' : 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, cellSize * 0.15, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
}

function drawGiantStone(x, y, color, isSquatter = false) {
    // The center is exactly halfway between the top-left and bottom-right intersections
    const cx = padding + x * cellSize + cellSize / 2;
    const cy = padding + y * cellSize + cellSize / 2;
    
    // Total width spans almost 2 cells. Standard stone radius is roughly cellSize/2.
    // Giant stone radius should be slightly less than full cellSize.
    const radius = cellSize - 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    
    // Gradients for 3D effect
    const gradient = ctx.createRadialGradient(
        cx - radius / 3, 
        cy - radius / 3, 
        radius / 10, 
        cx, cy, radius
    );
    
    if (color === BLACK) {
        gradient.addColorStop(0, '#666');
        gradient.addColorStop(1, '#111');
    } else {
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#ccc');
    }
    
    ctx.fillStyle = gradient;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    
    if (color === WHITE) {
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    // Draw lock icon if it's an immortal squatter
    if (isSquatter) {
        ctx.font = `${radius * 0.8}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', cx, cy);
    }
    
    ctx.restore();
}

function drawDeadMarker(x, y) {
    const cx = padding + x * cellSize;
    const cy = padding + y * cellSize;
    const size = cellSize * 0.4;
    
    ctx.strokeStyle = 'red';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - size/2, cy - size/2);
    ctx.lineTo(cx + size/2, cy + size/2);
    ctx.moveTo(cx + size/2, cy - size/2);
    ctx.lineTo(cx - size/2, cy + size/2);
    ctx.stroke();
}

function drawTerritoryMarker(x, y, color) {
    const cx = padding + x * cellSize;
    const cy = padding + y * cellSize;
    const size = cellSize * 0.3;

    if (color === BLACK) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(cx - size/2, cy - size/2, size, size);
    } else if (color === WHITE) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillRect(cx - size/2, cy - size/2, size, size);
    } else if (color === DAME) {
        ctx.fillStyle = 'rgba(128, 128, 128, 0.6)';
        ctx.beginPath();
        ctx.moveTo(cx, cy - size/2);
        ctx.lineTo(cx + size/2, cy);
        ctx.lineTo(cx, cy + size/2);
        ctx.lineTo(cx - size/2, cy);
        ctx.closePath();
        ctx.fill();
    }
}

function drawSkillValidTarget(x, y) {
    const cx = padding + x * cellSize;
    const cy = padding + y * cellSize;
    const radius = cellSize * 0.46;
    
    ctx.save();
    ctx.strokeStyle = 'rgba(100, 220, 100, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(100, 220, 100, 0.4)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
}

function drawSkillHighlight(x, y, style) {
    if (!style) return;

    const cx = padding + x * cellSize;
    const cy = padding + y * cellSize;
    const radius = cellSize * 0.48;
    
    ctx.save();
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = style.glowColor;
    ctx.shadowBlur = 10;
    
    if (style.isDotted) {
        ctx.setLineDash([5, 5]);
    }
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
}

function drawStone(x, y, color) {
    paintStone(padding + x * cellSize, padding + y * cellSize, cellSize * 0.45, color);
}

/** Draws a stone anywhere on the canvas, in pixels. */
function paintStone(cx, cy, radius, color) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    
    const gradient = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
    
    if (color === BLACK) {
        gradient.addColorStop(0, '#555');
        gradient.addColorStop(1, '#000');
    } else {
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#ccc');
    }
    
    ctx.fillStyle = gradient;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
}

// ====================== Game Logic ======================
function calculateScore() {
    let blackTerritory = 0;
    let whiteTerritory = 0;
    
    const scoring = territoryScoring(board, markedDead, false);

    territoryMap = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            const s = scoring[i][j];
            if (s.isTerritoryFor === BLACK) {
                if (board[i][j] === EMPTY) blackTerritory++;
                territoryMap[i][j] = BLACK;
            } else if (s.isTerritoryFor === WHITE) {
                if (board[i][j] === EMPTY) whiteTerritory++;
                territoryMap[i][j] = WHITE;
            } else if (board[i][j] === EMPTY) {
                if (s.isDame || s.belongsToSekiGroup !== EMPTY) {
                    territoryMap[i][j] = DAME;
                }
            }
        }
    }

    const finalScores = finalTerritoryScore(board, markedDead, captures[BLACK], captures[WHITE], KOMI, false);

    return {
        black: { territory: blackTerritory, captures: captures[BLACK], total: finalScores.black },
        white: { territory: whiteTerritory, captures: captures[WHITE], komi: KOMI, total: finalScores.white }
    };
}

function isMyTurn() {
    if (gameMode === 'local') return true;
    return currentPlayer === myColor;
}

/** Online, a player's hand and hidden stones are nobody else's business. */
function canSeeSecretsOf(player) {
    return gameMode !== 'online' || player === myColor;
}

function logTypeOf(player) {
    return player === BLACK ? 'black' : 'white';
}

function logMove(player, x, y, capturedCount) {
    const label = coordLabel(x, y);
    let msg = t(player === BLACK ? 'logBlackPlaced' : 'logWhitePlaced', { col: label[0], row: label.slice(1) });
    if (capturedCount > 0) msg += t('logCaptured', { count: capturedCount });
    addLog(msg, logTypeOf(player));
}

/** Logs a skill together with the cells it was used on. `suffix` adds an outcome. */
function logSkill(player, skill, cells, suffix = '') {
    const positions = cells.map(({ x, y }) => coordLabel(x, y)).join(', ');
    addLog(t('logSkillAt', { player: getPlayerLabel(player), skill: t(skill.nameKey), pos: positions }) + suffix, logTypeOf(player));
}

// ====================== Turn Flow (shared by local & online) ======================
function recordHistory() {
    history.push(cloneBoard(board));
    if (history.length > 2) history.shift();
}

/** Ends the current player's turn and hands over to the other side. */
function switchTurn({ isPass = false } = {}) {
    const player = currentPlayer;

    // Debuffs on me have done their work, and zones age by one turn
    skillManager.clearEffects(player);
    skillManager.decrementEffects(player);
    checkHandLimit(player);

    lastMovedColor = player;
    currentPlayer = opponentOf(player);
    showingTerritory = false;
    territoryMap = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    skillManager.resetTurn(currentPlayer);
    if (!isPass) turnCount++;
}

/** Refreshes the screen after a move and starts whatever comes next. */
function continueGame() {
    drawBoard();
    updateUI();
    if (checkCaptureGoal()) return;
    checkDrawRound();
    startMoveTimer();
}

/** Applies a normal stone placement that has already been checked with getMoveError(). */
function applyMove(x, y) {
    consecutivePasses = 0;
    if (triggerVoidStone(x, y)) return;

    const player = currentPlayer;
    recordHistory();
    const captured = placeStone(x, y, player);
    lastMove = { x, y };
    lastMovedColor = player;

    playStoneSound();
    logMove(player, x, y, captured.length);

    // Notify SkillManager of capture for KO Hunter scaling
    // A KO candidate capture is 1 stone where that stone was a single-stone group.
    let koCapture = null;
    if (captured.length === 1) {
        const prevBoard = history[history.length - 1];
        const { x: cx, y: cy } = captured[0];
        if (getGroup(cx, cy, prevBoard).stones.length === 1) koCapture = captured[0];
    }
    skillManager.notifyCapture(player, captured.length, { x, y }, koCapture);

    if (skillManager.activeEffects.extraMoves[player] > 0) {
        skillManager.activeEffects.extraMoves[player]--;
        addLog(t('extraMoveTriggered', { player: getPlayerLabel(player) }), 'system');
    } else {
        switchTurn();
    }
    continueGame();
}

/**
 * If the current player is stepping on an enemy Void Stone, springs the trap:
 * the stone materialises, captures what it can, and the turn is forfeited.
 * Both online clients know every Void Stone, so each works this out by itself.
 */
function triggerVoidStone(x, y) {
    const voidStones = skillManager.activeEffects.voidStones;
    const idx = voidStones.findIndex(vs => vs.x === x && vs.y === y && vs.owner !== currentPlayer);
    if (idx === -1) return false;

    const tripper = currentPlayer;
    const { owner } = voidStones.splice(idx, 1)[0];

    const captured = placeStone(x, y, owner);

    // Self-Destruct: if the void stone has no liberties, it vanishes again
    const group = board[x][y] === owner ? getGroup(x, y) : null;
    const selfDestructed = group !== null && group.liberties.length === 0 && !group.hasSquatter;
    if (selfDestructed) removeStone(x, y);

    playSkillSound('impact');
    showSkillPopup(t('skillVoidStoneTriggered'), true);
    skillManager.addTransientHighlight(x, y, {
        borderColor: 'rgba(150, 100, 255, 0.9)',
        glowColor: 'rgba(150, 100, 255, 0.6)'
    });

    let msg = t('logVoidTriggered', { player: getPlayerLabel(tripper), owner: getPlayerLabel(owner), pos: coordLabel(x, y) });
    if (selfDestructed) msg += t('logVoidSelfDestructed');
    else if (captured.length > 0) msg += t('logCaptured', { count: captured.length });
    addLog(msg, 'system');

    recordHistory();
    switchTurn();
    continueGame();
    return true;
}

/** Visual feedback for a captured Surprise stone. */
function showTrapExplosion(cells) {
    showSkillPopup(t('surpriseExploded'), true);
    skillManager.highlightCells(cells, {
        borderColor: 'rgba(255, 100, 0, 0.9)',
        glowColor: 'rgba(255, 200, 0, 0.7)',
    });
}

/**
 * Checks if a player has exceeded the 3-skill hand limit and drops the oldest if so.
 */
function checkHandLimit(player) {
    const hand = skillManager.playerHands[player];
    if (hand.length <= 3) return;
    const droppedSkillId = hand.shift();
    const params = { player: getPlayerLabel(player), skill: t(skillMeta[droppedSkillId].nameKey) };
    addLog(t(canSeeSecretsOf(player) ? 'skillDropped' : 'skillDroppedGeneric', params), 'system');
}

/** Wraps up a skill on either side, ending the turn if the skill does so. (x, y) is its last target, if any. */
function finishSkill(endsTurn, x = null, y = null) {
    if (endsTurn) {
        recordHistory();
        lastMove = x === null ? null : { x, y };
        consecutivePasses = 0;
        switchTurn();
        continueGame();
    } else {
        drawBoard();
        updateUI();
        checkCaptureGoal();
    }
}

/**
 * Handle success logic after the local player has applied a skill
 */
function handleSkillApplied(endsTurn, x = null, y = null) {
    playSkillSound('shimmer');
    
    const box = document.getElementById('instruction-box');
    if (box) {
        box.textContent = t('skillSuccessMsg');
        box.classList.add('success');
        box.classList.remove('highlight');
    }

    finishSkill(endsTurn, x, y);
}

/** Skips a turn. Losing one to the fog is a penalty, not an offer to end the game. */
function applyPass({ isFogPenalty = false } = {}) {
    const player = currentPlayer;
    recordHistory();
    if (isFogPenalty) {
        addLog(t('logFogPenalty', { player: getPlayerLabel(player) }), logTypeOf(player));
    } else {
        addLog(t(player === BLACK ? 'logBlackPassed' : 'logWhitePassed'), logTypeOf(player));
    }

    consecutivePasses = isFogPenalty ? 0 : consecutivePasses + 1;
    switchTurn({ isPass: true });

    if (consecutivePasses >= 2 && captureGoal > 0) {
        updateUI();
        finishCaptureRace('winsByMoreCaptures');
    } else if (consecutivePasses >= 2) {
        enterScoring();
    } else {
        drawBoard();
        updateUI();
        startMoveTimer();
    }
}

function applyResign(loser) {
    if (gamePhase === 'finished') return;
    const winner = getPlayerLabel(opponentOf(loser));
    finishGame('resignation', `<p style="text-align:center; font-size:1.2rem;">${t('winsByResignation', { winner })}</p>`);
}

/** Resigns the local player: my colour online, whoever is to move on a shared screen. */
function resignGame() {
    if (gameMode === 'online') wsSend('resign', {});
    applyResign(gameMode === 'online' ? myColor : currentPlayer);
}

// ====================== Scoring Phase ======================
function enterScoring() {
    clearMoveTimer();
    gamePhase = 'scoring';
    showingTerritory = true;
    resetScoreAcceptance();
    document.getElementById('scoring-banner').classList.remove('hidden');
    document.querySelector('.controls').style.display = 'none';

    calculateScore();
    drawBoard();
    updateUI();
}

/** The dead-stone marking as a string, to compare what both players are looking at. */
function getDeadMarks() {
    return markedDead.map(col => col.map(dead => (dead ? '1' : '0')).join('')).join('');
}

/** Any change to the marking needs a fresh OK from both sides. */
function resetScoreAcceptance() {
    scoreAccepted = { [BLACK]: false, [WHITE]: false };
    updateScoringUI();
}

/** Online, the result only stands once both players have accepted the same marking. */
function acceptScore(player) {
    scoreAccepted[player] = true;
    updateScoringUI();
    if (gameMode !== 'online' || (scoreAccepted[BLACK] && scoreAccepted[WHITE])) applyAcceptScore();
}

/** Having accepted, I wait for the opponent to accept too, change the marking or resume. */
function isWaitingForScore() {
    return gameMode === 'online' && scoreAccepted[myColor];
}

function updateScoringUI() {
    const waiting = isWaitingForScore();
    document.getElementById('btn-accept-score').disabled = waiting;
    document.getElementById('btn-resume-game').disabled = waiting;

    const statusEl = document.getElementById('scoring-status');
    const opponentAccepted = gameMode === 'online' && scoreAccepted[opponentOf(myColor)];
    statusEl.classList.toggle('hidden', !waiting && !opponentAccepted);
    statusEl.textContent = waiting ? t('scoreWaiting') : opponentAccepted ? t('scoreOpponentAccepted') : '';
}

function applyMarkDead(x, y) {
    const group = getGroup(x, y);
    const isNowDead = !markedDead[x][y];
    
    group.stones.forEach(([cx, cy]) => {
        markedDead[cx][cy] = isNowDead;
    });
    
    resetScoreAcceptance();
    calculateScore();
    drawBoard();
}

function applyAcceptScore() {
    const score = calculateScore();
    document.getElementById('scoring-banner').classList.add('hidden');
    document.querySelector('.controls').style.display = 'flex';
    
    let winner = score.black.total > score.white.total ? t('black') : t('white');
    let margin = Math.abs(score.black.total - score.white.total);
    
    const detailsHtml = `
        <p><strong>${t('black')}:</strong> ${score.black.total} ${t('pts')}<br>
        <span class="captures">(${t('territory')}: ${score.black.territory}, ${t('captures')}: ${score.black.captures})</span></p>
        <div style="height: 10px;"></div>
        <p><strong>${t('white')}:</strong> ${score.white.total} ${t('pts')}<br>
        <span class="captures">(${t('territory')}: ${score.white.territory}, ${t('captures')}: ${score.white.captures}, ${t('komi')}: ${score.white.komi})</span></p>
        <div style="height: 15px;"></div>
        <p style="text-align: center; color: var(--board-color);"><strong>${t('winsBy', { winner, margin })}</strong></p>
    `;
    finishGame('gameOver', detailsHtml);
}

function applyResumeGame() {
    gamePhase = 'playing';
    showingTerritory = false;
    consecutivePasses = 0;
    markedDead = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));
    
    document.getElementById('scoring-banner').classList.add('hidden');
    document.querySelector('.controls').style.display = 'flex';
    drawBoard();
    updateUI();
    startMoveTimer();
}

// ====================== User Interaction (click, buttons) ======================
function getCanvasCoordinates(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

canvas.addEventListener('click', (e) => {
    const coords = getCanvasCoordinates(e);
    const x = coords.x;
    const y = coords.y;

    const gridX = Math.round((x - padding) / cellSize);
    const gridY = Math.round((y - padding) / cellSize);

    if (gridX >= 0 && gridX < BOARD_SIZE && gridY >= 0 && gridY < BOARD_SIZE) {
        // Block all input while a skill animation is running
        if (skillManager.isApplyingEffect) return;

        if (gamePhase === 'playing') {
            if (skillManager.activeSkill && isMyTurn()) {
                // Skill targeting mode (delegate to manager)
                (async () => {
                    const epoch = gameEpoch;
                    const result = await skillManager.handleTargetClick(gridX, gridY, gameMode === 'online', wsSend);
                    if (epoch !== gameEpoch) return;
                    if (result === true) {
                        // Multi-step skill waiting for next step
                        drawBoard();
                        updateSkillUI();
                    } else if (result.applied) {
                        handleSkillApplied(result.endsTurn, gridX, gridY);
                    } else if (result.applied === false) {
                        drawBoard();
                        updateSkillUI();
                    }
                })();
            } else if (isMyTurn()) {
                // Check Blindfold fog overlap
                const inFog = skillManager.activeEffects.blindfolds.some(fog => {
                    // Only apply penalty if the active player is NOT the owner
                    if (gameMode === 'online' && currentPlayer === fog.owner) return false;
                    
                    const size = fog.size || 2;
                    return gridX >= fog.x && gridX < fog.x + size && gridY >= fog.y && gridY < fog.y + size;
                });

                if (inFog && board[gridX][gridY] !== EMPTY) {
                    // Forced skip!
                    playDisallowSound();
                    showSkillPopup(t('fogOverlap'), true);
                    if (gameMode === 'online') {
                        wsSend('pass', { fog: true });
                    }
                    applyPass({ isFogPenalty: true });
                } else if (board[gridX][gridY] === EMPTY) {
                    tryPlaceStone(gridX, gridY);
                } else {
                    playDisallowSound(); // Cell occupied
                }
            }
        } else if (gamePhase === 'scoring') {
            if (board[gridX][gridY] !== EMPTY && !isWaitingForScore()) {
                applyMarkDead(gridX, gridY);
                if (gameMode === 'online') {
                    wsSend('mark_dead', { x: gridX, y: gridY });
                }
            }
        }
    }
});

// Cancel skill on right-click or Esc
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (skillManager.activeSkill && !skillManager.isApplyingEffect) {
        skillManager.cancelActiveSkill();
        updateSkillUI();
        drawBoard();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && skillManager.activeSkill && !skillManager.isApplyingEffect) {
        skillManager.cancelActiveSkill();
        hoveredCell = null;
        updateSkillUI();
        drawBoard();
    }
});

// Mousemove for skill hover highlighting
canvas.addEventListener('mousemove', (e) => {
    if (!skillManager.activeSkill) {
        if (hoveredCell) {
            hoveredCell = null;
            drawBoard();
        }
        return;
    }
    
    const coords = getCanvasCoordinates(e);
    const x = coords.x;
    const y = coords.y;
    const gridX = Math.round((x - padding) / cellSize);
    const gridY = Math.round((y - padding) / cellSize);
    
    if (gridX >= 0 && gridX < BOARD_SIZE && gridY >= 0 && gridY < BOARD_SIZE) {
        if (skillManager.isValidTargetHover(gridX, gridY)) {
            if (!hoveredCell || hoveredCell.x !== gridX || hoveredCell.y !== gridY) {
                hoveredCell = { x: gridX, y: gridY };
                drawBoard();
            }
            return;
        }
    }
    if (hoveredCell) {
        hoveredCell = null;
        drawBoard();
    }
});

canvas.addEventListener('mouseleave', () => {
    if (hoveredCell) {
        hoveredCell = null;
        drawBoard();
    }
});

/** One audio context for all sounds: browsers only allow a few of them. Null if there is no audio. */
function getAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    sharedAudioContext ??= new AudioContext();
    if (sharedAudioContext.state !== 'running') sharedAudioContext.resume(); // e.g. after the phone was locked
    return sharedAudioContext;
}
let sharedAudioContext = null;

function playStoneSound() {
    try {
        const audioCtx = getAudioContext();
        if (!audioCtx) return;
        
        // 1. Initial "click/snap" (High frequency)
        const snapOsc = audioCtx.createOscillator();
        const snapGain = audioCtx.createGain();
        snapOsc.type = 'triangle';
        snapOsc.frequency.setValueAtTime(800, audioCtx.currentTime);
        snapOsc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.02);
        
        snapGain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        snapGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
        
        snapOsc.connect(snapGain);
        snapGain.connect(audioCtx.destination);
        
        // 2. Main "thump" (Lower frequency, wood-like)
        const thumpOsc = audioCtx.createOscillator();
        const thumpGain = audioCtx.createGain();
        thumpOsc.type = 'sine';
        thumpOsc.frequency.setValueAtTime(150, audioCtx.currentTime);
        thumpOsc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.1);
        
        thumpGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        thumpGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        
        thumpOsc.connect(thumpGain);
        thumpGain.connect(audioCtx.destination);
        
        snapOsc.start();
        snapOsc.stop(audioCtx.currentTime + 0.05);
        thumpOsc.start();
        thumpOsc.stop(audioCtx.currentTime + 0.2);
    } catch (e) {
        console.log('Audio play failed', e);
    }
}

function playDisallowSound() {
    try {
        const audioCtx = getAudioContext();
        if (!audioCtx) return;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime); // Low warning buzz
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
        console.log('Audio play failed', e);
    }
}

/** White noise through a filter that glides through `frequencies`, fading out. */
function playNoise(audioCtx, destination, start, seconds, filterType, frequencies, volume) {
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * seconds, audioCtx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(frequencies[0], start);
    frequencies.slice(1).forEach((frequency, i) => {
        filter.frequency.exponentialRampToValueAtTime(frequency, start + seconds * (i + 1) / (frequencies.length - 1));
    });
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(start);
}

/** Plays a sound, `delay` ms from now. */
function playSkillSound(type = 'impact', delay = 0) {
    try {
        const audioCtx = getAudioContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime + delay / 1000;
        
        const masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.2, now);
        masterGain.connect(audioCtx.destination);

        if (type === 'shimmer') {
            // Option A: Shimmer (Magical/Sparkly)
            for (let i = 0; i < 3; i++) {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1200 + i * 400, now);
                osc.frequency.exponentialRampToValueAtTime(800 + i * 200, now + 0.3);
                
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                
                osc.connect(gain);
                gain.connect(masterGain);
                osc.start(now + i * 0.05);
                osc.stop(now + 0.4 + i * 0.05);
            }
        } else if (type === 'impact') {
            // Option B: Impact (Powerful Thump)
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);
            
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'energy') {
            // Option C: Energy (Rising Charge)
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, now);
            osc.frequency.exponentialRampToValueAtTime(1000, now + 0.25);
            
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'boom') {
            // Explosion: a deep drop under a burst of low noise
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(130, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);
            gain.gain.setValueAtTime(1.6, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + 0.5);
            playNoise(audioCtx, masterGain, now, 0.5, 'lowpass', [1800, 120], 1.2);
        } else if (type === 'whoosh') {
            // Whirlwind: noise sweeping up and down again
            playNoise(audioCtx, masterGain, now, 1.1, 'bandpass', [250, 1500, 300], 1.4);
        }
    } catch (e) {
        console.log('Skill sound failed', e);
    }
}

function showSkillPopup(text, isTrigger = false) {
    const popup = document.getElementById('skill-popup');
    if (!popup) return;

    popup.textContent = text;
    popup.classList.toggle('aside', visualEffects.length > 0); // Don't cover the show
    popup.classList.remove('trigger');
    if (isTrigger) popup.classList.add('trigger');
    
    popup.classList.add('show');
    
    setTimeout(() => {
        popup.classList.remove('show');
    }, 2000);
}

/** Tells the player why a move isn't possible. */
function rejectMove(reason) {
    playDisallowSound();
    const skillKeys = {
        under_construction: 'skillUnderConstruction',
        illegal_construction: 'skillIllegalConstruction',
        no_slacking: 'skillNoSlacking'
    };
    if (skillKeys[reason]) showSkillPopup(t('skillTriggered', { skill: t(skillKeys[reason]) }), true);
}

function tryPlaceStone(x, y) {
    const error = getMoveError(x, y, currentPlayer);
    if (error) {
        rejectMove(error);
        return;
    }

    // Apply "Oops, My Bad" deviation: slip to a random neighbouring point where a stone may go
    if (skillManager.activeEffects.oops === currentPlayer) {
        const deviations = squareCells(x - 1, y - 1, 3).filter(c =>
            (c.x !== x || c.y !== y) && getMoveError(c.x, c.y, currentPlayer) === null);
        if (deviations.length > 0) {
            ({ x, y } = deviations[Math.floor(Math.random() * deviations.length)]);
            playSkillSound('impact');
            showSkillPopup(t('skillTriggered', { skill: t('skillOops') }), true);
        }
    }

    // Send before applying: the move may set off a draw round, and the opponent must hear of the move first
    if (gameMode === 'online') {
        wsSend('move', { x, y });
    }
    applyMove(x, y);
}

function updateUI() {
    document.getElementById('player-black').classList.toggle('active', currentPlayer === BLACK);
    document.getElementById('player-white').classList.toggle('active', currentPlayer === WHITE);
    
    document.getElementById('black-captures').innerText = captures[BLACK];
    document.getElementById('white-captures').innerText = captures[WHITE];
    document.querySelectorAll('.capture-goal').forEach(el => {
        el.textContent = captureGoal > 0 ? ` / ${captureGoal}` : '';
    });
    
    // Update turn counter
    const turnEl = document.getElementById('current-turn');
    if (turnEl) turnEl.textContent = turnCount + 1;

    updateSkillUI();
}

function refreshUI() {
    updateUI();
    drawBoard();

    // Sync Music
    syncLobbyMusic();
    
    updateScoringUI();

    // Texts of open modals that aren't plain data-i18n labels
    const drawModal = document.getElementById('skill-draw-modal');
    const player = parseInt(drawModal.dataset.drawPlayer);
    if (!isNaN(player)) renderDrawModalTexts(player, parseInt(drawModal.dataset.roundTier));
    document.querySelectorAll('.draw-card').forEach(renderSkillCard);
}

// ====================== Game Log ======================
function addLog(message, type = 'system') {
    const container = document.getElementById('game-log-content');
    if (!container) return;
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    container.appendChild(entry);
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

function clearLog() {
    const container = document.getElementById('game-log-content');
    if (container) container.innerHTML = '';
}

function getPlayerLabel(player) {
    return player === BLACK ? t('black') : t('white');
}

// ====================== Skills System ======================

function renderSkillCard(card) {
    const meta = skillMeta[card.dataset.skillId];
    card.innerHTML = `
        <div class="draw-card-icon">${meta.icon}</div>
        <div class="draw-card-tier">${t(`tier${meta.tier}`)}</div>
        <div class="draw-card-name">${t(meta.nameKey)}</div>
        <div class="draw-card-desc">${t(meta.descKey)}</div>
    `;
}

/** Adds a skill to a player's hand and tells the online opponent that something was picked. */
function gainSkill(player, skillId) {
    skillManager.addSkillToHand(player, skillId);
    if (gameMode === 'online') wsSend('skill_pick', { player, skillId });
    updateSkillUI();
}

/**
 * Offers skill cards to choose from. The first one clicked goes to the player's
 * hand; onPicked runs after a brief pause that shows the selection.
 */
function showSkillChoices(container, player, options, onPicked) {
    const epoch = gameEpoch;
    let picked = false;

    container.replaceChildren(...options.map(skillId => {
        const card = document.createElement('div');
        card.className = 'draw-card';
        card.dataset.skillId = skillId;
        renderSkillCard(card);
        card.addEventListener('click', () => {
            if (picked || epoch !== gameEpoch || gamePhase === 'finished') return;
            picked = true;
            card.classList.add('selected');
            gainSkill(player, skillId);
            addLog(t('drewLabel', { player: getPlayerLabel(player), skill: t(skillMeta[skillId].nameKey) }), 'system');
            setTimeout(() => {
                if (epoch === gameEpoch) onPicked();
            }, 600);
        });
        return card;
    }));
}

/** Cashing in KO Hunter or Soul Reaper: pick 1 of 2 skills of the same tier. */
function showSelectionModal(player, tier, titleKey, descKey) {
    return new Promise((resolve) => {
        const modal = document.getElementById('kohunter-modal');
        const texts = { 'kohunter-modal-title': titleKey, 'kohunter-modal-subtitle': descKey };
        Object.entries(texts).forEach(([id, key]) => {
            const el = document.getElementById(id);
            el.textContent = t(key);
            el.setAttribute('data-i18n', key);
        });

        showSkillChoices(document.getElementById('kohunter-pool'), player, skillManager.getExchangeOptions(player, tier), () => {
            modal.classList.add('hidden');
            resolve();
        });
        modal.classList.remove('hidden');
    });
}

function showKOHunterModal(player, tier) {
    return showSelectionModal(player, tier, 'skillKOHunter', 'skillKOHunterDesc');
}

function showSoulReaperModal(player, tier) {
    return showSelectionModal(player, tier, 'skillSoulReaper', 'skillSoulReaperDesc');
}

// Instructions for each step of using a skill (i18n keys)
const stepMsgs = {
    dust_stone: ['skillActive'],
    dust_stone_medium: ['skillDustStoneMediumStep1'],
    dust_stone_large: ['skillDustStoneLargeStep1'],
    dust_stone_giant: ['skillDustStoneGiantStep1'],
    dust_stone_annihilation: ['skillDustStoneAnnihilationStep1'],
    under_construction: ['skillUnderConstructionStep1'],
    illegal_construction: ['skillIllegalConstructionStep1'],
    triple_kill: ['skillTripleKillStep1', 'skillTripleKillStep2', 'skillTripleKillStep3'],
    penta_kill: ['skillPentaKillStep1', 'skillPentaKillStep2', 'skillPentaKillStep3', 'skillPentaKillStep4', 'skillPentaKillStep5'],
    excuse_me: ['skillExcuseMeStep1', 'skillExcuseMeStep2'],
    flash_move: ['skillFlashMoveStep1', 'skillFlashMoveStep2'],
    yoink: ['skillYoinkStep1'],
    double_tap: ['skillDoubleTapStep1', 'skillDoubleTapStep2'],
    triple_salvo: ['skillTripleSalvoStep1', 'skillTripleSalvoStep2'],
    surprise: ['skillSurpriseStep1'],
    void_stone: ['skillVoidStoneStep1'],
    blindfold: ['skillBlindfoldStep1'],
    mirage: ['skillMirageStep1'],
    dibs: ['skillDibsStep1'],
    deep_mist: ['skillDeepMistStep1'],
    void_realm: ['skillVoidRealmStep1'],
    coming_through: ['skillComingThroughStep1'],
    eternal_night: ['skillEternalNightStep1'],
    the_squatter: ['skillTheSquatterStep1'],
};

let isSkillPanelOutdated = false;

function updateSkillUI() {
    const handEl = document.getElementById('skill-hand');
    const emptyEl = document.getElementById('skill-hand-empty');
    const statusEl = document.getElementById('skill-status');

    if (!handEl) return;

    // In online mode always show MY hand; in local mode show the active player's hand
    const viewPlayer = gameMode === 'online' ? myColor : currentPlayer;
    const hand = skillManager.playerHands[viewPlayer] || [];
    const canUse = isMyTurn() && !skillManager.skillUsedThisTurn[currentPlayer] && gamePhase === 'playing';

    // Hand limit warning
    const warningEl = document.getElementById('skill-hand-warning');
    if (warningEl) {
        warningEl.classList.toggle('hidden', hand.length <= 3);
    }

    // Remove all existing dynamic buttons (keep the empty placeholder)
    handEl.querySelectorAll('.skill-btn').forEach(btn => btn.remove());

    // Show/hide the whole skill panel
    const panelEl = handEl.closest('.skill-panel');
    const testActions = document.getElementById('test-mode-actions');
    const inTestUrl = window.location.pathname.startsWith('/test');
    
    if (testActions && (window.isTestMode || inTestUrl)) {
        testActions.classList.remove('hidden');
    }
    
    // Showing or hiding the panel moves the board. In the middle of an effect that has to wait.
    isSkillPanelOutdated = visualEffects.length > 0;
    if (panelEl && !isSkillPanelOutdated) {
        panelEl.style.display = (hand.length === 0 && !window.isTestMode && !inTestUrl) ? 'none' : 'flex';
    }

    if (hand.length === 0) {
        if (emptyEl) emptyEl.style.display = (window.isTestMode || inTestUrl) ? 'none' : '';
    } else {
        if (emptyEl) emptyEl.style.display = 'none';

        // Unique logic per skill using global skillMeta

        // Show duplicates as one button with a count
        const uniqueHand = [...new Set(hand)];
        uniqueHand.forEach(skillId => {
            const meta = skillMeta[skillId] || { icon: '✨', nameKey: skillId, descKey: '' };
            const count = hand.filter(id => id === skillId).length;
            const isActive = skillManager.activeSkillSourceId === skillId;
            const isUsable = canUse && skillManager.isSkillUsable(skillId, board, currentPlayer);

            const btn = document.createElement('button');
            btn.className = 'btn skill-btn' + (isActive ? ' skill-active' : '');
            btn.disabled = !isUsable;
            btn.dataset.skillId = skillId;
            btn.title = t(meta.descKey);
            const tierKey = `tier${meta.tier || 1}`;
            
            let progressHtml = '';
            if (skillId.startsWith('ko_hunter_')) {
                const captures = skillManager.koCaptures[viewPlayer] || 0;
                const total = 2; // Fixed requirement
                const percent = Math.min((captures / total) * 100, 100);
                progressHtml = `
                    <div class="skill-progress-bar">
                        <div class="skill-progress-fill" style="width: ${percent}%"></div>
                        <span class="skill-progress-text">${captures}/${total}</span>
                    </div>
                `;
            } else if (skillId.startsWith('soul_reaper_')) {
                const captures = skillManager.soulReaperCaptures[viewPlayer] || 0;
                const total = 10;
                const percent = Math.min((captures / total) * 100, 100);
                progressHtml = `
                    <div class="skill-progress-bar">
                        <div class="skill-progress-fill" style="width: ${percent}%"></div>
                        <span class="skill-progress-text">${captures}/${total}</span>
                    </div>
                `;
            }

            btn.innerHTML = `
                <span class="skill-tier" data-i18n="${tierKey}">${t(tierKey)}</span>
                <span class="skill-icon">${meta.icon}</span>
                <span class="skill-name">${t(meta.nameKey)}${count > 1 ? ` ×${count}` : ''}</span>
                ${progressHtml}
                <span class="skill-desc">${t(meta.descKey)}</span>
            `;
            btn.addEventListener('click', () => handleSkillButtonClick(skillId));
            handEl.appendChild(btn);
        });
    }

    // Skill status bar
    const box = document.getElementById('instruction-box');
    if (box) {
        const isMyTurn = (gameMode !== 'online' || myColor === currentPlayer);
        if (isMyTurn) {
            box.classList.remove('hidden');
        } else {
            box.classList.add('hidden');
        }
    }

    if (statusEl) {
        const activeId = skillManager.activeSkill ? skillManager.activeSkill.id : null;
        if (activeId && stepMsgs[activeId]) {
            const msg = t(stepMsgs[activeId][skillManager.skillStep - 1]);
            statusEl.textContent = msg;
            statusEl.classList.remove('hidden');
            
            const box = document.getElementById('instruction-box');
            if (box) {
                box.textContent = msg;
                box.classList.add('highlight');
                box.classList.remove('success');
            }
        } else if (skillManager.skillUsedThisTurn[currentPlayer]) {
            statusEl.textContent = t('skillUsed');
            statusEl.classList.remove('hidden');
            
            const box = document.getElementById('instruction-box');
            if (box) {
                box.textContent = t('skillUsed');
                box.classList.add('success');
                box.classList.remove('highlight');
            }
        } else {
            statusEl.classList.add('hidden');
            
            const box = document.getElementById('instruction-box');
            if (box) {
                box.textContent = t('instructionPlaceholder');
                box.classList.remove('highlight', 'success');
            }
        }
    }
}

/** Whether I may act on the board or use a skill right now. */
function canAct() {
    return isMyTurn() && gamePhase === 'playing' && !skillManager.isApplyingEffect;
}

function handleSkillButtonClick(skillId) {
    if (!canAct() || skillManager.skillUsedThisTurn[currentPlayer]) return;
    if (!skillManager.playerHasSkill(currentPlayer, skillId)) return;

    // Skills without a target step take effect at once, so ask first
    if (['no_slacking', 'oops'].includes(skillId)) {
        const { nameKey, descKey } = skillManager.getSkillById(skillId);
        showConfirm(nameKey, [descKey, 'useSkillQuery'], () => {
            if (canAct()) activateSkill(skillId);
        });
        return;
    }
    activateSkill(skillId);
}

/** Uses a skill card, or starts/cancels targeting if it needs a target. */
async function activateSkill(skillId) {
    const player = currentPlayer;
    const epoch = gameEpoch;
    const result = await skillManager.toggleSkill(skillId, gameMode === 'online', wsSend);
    if (epoch !== gameEpoch) return;

    if (result.applied || skillManager.activeSkill) {
        const key = result.applied ? 'usedLabel' : 'activatedLabel';
        addLog(t(key, { player: getPlayerLabel(player), skill: t(skillManager.getSkillById(skillId).nameKey) }), 'system');
    }
    if (result.applied) handleSkillApplied(result.endsTurn);
    updateSkillUI();
    drawBoard();
}

// ====================== Draw Round ======================

let maxSkillTier = 1;
let roundsSinceLastTierUpgrade = 0;

function randomDrawInterval() {
    return 5 + Math.floor(Math.random() * 11); // 5-15 turns
}

function checkDrawRound() {
    if (gamePhase !== 'playing' || window.isTestMode || turnCount < nextDrawAt) return;
    // Online, only the player who just moved triggers the draw and notifies the opponent
    if (gameMode === 'online' && lastMovedColor !== myColor) return;

    // Schedule next draw
    nextDrawAt = turnCount + randomDrawInterval();

    // Randomized Tier for this round
    const roundTier = Math.floor(Math.random() * maxSkillTier) + 1;

    if (gameMode === 'online') wsSend('draw_round', { nextDrawAt, roundTier });
    beginDrawRound(roundTier);
}

function beginDrawRound(roundTier) {
    gamePhase = 'drawing';
    drawPending = { [BLACK]: true, [WHITE]: true };
    startMoveTimer(); // Nobody's clock runs while they are still picking

    if (gameMode === 'online') {
        // Both pick at the same time, each on their own screen
        showDrawModal(myColor, roundTier, () => {
            wsSend('draw_done', {});
            completeDraw(myColor);
        });
    } else {
        // Local: Black draws first, then White
        showDrawModal(BLACK, roundTier, () => {
            showDrawModal(WHITE, roundTier, () => {
                completeDraw(BLACK);
                completeDraw(WHITE);
            });
        });
    }
}

/** A player is done picking: from here on their clock may run again. */
function completeDraw(player) {
    if (!drawPending[player]) return;
    drawPending[player] = false;

    const isDoneHere = gameMode === 'online' ? player === myColor : !drawPending[BLACK] && !drawPending[WHITE];
    if (isDoneHere && gamePhase === 'drawing') {
        gamePhase = 'playing';
        updateSkillUI();
        drawBoard();
        rollTierUpgrade();
    }
    if (currentPlayer === player) startMoveTimer();
}

/** 20% chance to increase the max tier after a draw round, or guaranteed after 5 rounds. */
function rollTierUpgrade() {
    // In online mode, let Black decide to keep it in sync
    if ((gameMode === 'online' && myColor !== BLACK) || maxSkillTier >= 5) return;

    roundsSinceLastTierUpgrade++;
    if (roundsSinceLastTierUpgrade < 5 && Math.random() >= 0.2) return;

    maxSkillTier++;
    roundsSinceLastTierUpgrade = 0;
    addLog(t('maxTierIncreased', { tier: t(`tier${maxSkillTier}`) }), 'system');
    if (gameMode === 'online') wsSend('game_state_sync', { maxSkillTier, roundsSinceLastTierUpgrade });
}

function renderDrawModalTexts(player, roundTier) {
    document.getElementById('draw-modal-player').textContent = t('isDrawing', { player: getPlayerLabel(player) });
    document.getElementById('draw-modal-tier').textContent = t('drawRoundTier', { tier: t(`tier${roundTier}`) });
}

function showDrawModal(player, roundTier, onComplete) {
    const modal = document.getElementById('skill-draw-modal');
    const cardsEl = document.getElementById('draw-cards');

    // Remembered so the texts can be redone when the language changes
    modal.dataset.drawPlayer = player;
    modal.dataset.roundTier = roundTier;
    renderDrawModalTexts(player, roundTier);

    showSkillChoices(cardsEl, player, skillManager.getDrawOptions(player, 3, roundTier), () => {
        modal.classList.add('hidden');
        onComplete();
    });
    // Stop the countdown as soon as a card is chosen
    cardsEl.querySelectorAll('.draw-card').forEach(card => card.addEventListener('click', clearDrawTimer));

    modal.classList.remove('hidden');
    startDrawTimer(() => {
        // Out of time: pick one at random
        const cards = cardsEl.querySelectorAll('.draw-card');
        cards[Math.floor(Math.random() * cards.length)].click();
    });
}

/** Games with a clock also limit how long a player may think about which card to pick. */
function startDrawTimer(onExpire) {
    clearDrawTimer();
    const el = document.getElementById('draw-timer');
    el.classList.toggle('hidden', moveTimerSeconds === null);
    if (moveTimerSeconds === null) return;

    const deadline = Date.now() + DRAW_TIME_LIMIT * 1000;
    const tick = () => {
        const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        el.textContent = `⏱ ${secondsLeft}`;
        if (secondsLeft === 0) {
            clearDrawTimer();
            onExpire();
        }
    };
    tick();
    drawTimerIntervalId = setInterval(tick, 250);
}

function clearDrawTimer() {
    clearInterval(drawTimerIntervalId);
    drawTimerIntervalId = null;
}

/**
 * Special modal for the Gambler skill choices.
 */
function showGamblerModal(player, tier) {
    return new Promise((resolve) => {
        const epoch = gameEpoch;
        const modal = document.getElementById('gambler-modal');
        const optionsEl = document.getElementById('gambler-options');
        const conversionEl = document.getElementById('gambler-conversion-pool');
        const msgEl = document.getElementById('gambler-result-msg');
        const luckBtn = document.getElementById('btn-gambler-luck');
        const convertBtn = document.getElementById('btn-gambler-convert');

        // Reset state
        modal.classList.remove('hidden');
        optionsEl.classList.remove('hidden');
        conversionEl.classList.add('hidden');
        msgEl.className = 'gambler-result-msg hidden';
        luckBtn.style.display = (tier >= 5) ? 'none' : '';

        const close = () => {
            modal.classList.add('hidden');
            resolve();
        };

        // --- Try Your Luck ---
        luckBtn.onclick = () => {
            const success = Math.random() < 0.5;
            const newTier = success ? tier + 1 : tier - 1;
            const outcomeKey = success ? 'gamblerLuckSuccess' : newTier > 0 ? 'gamblerLuckFail' : 'gamblerLuckPoof';
            if (newTier > 0) gainSkill(player, `gambler_${newTier}`);

            optionsEl.classList.add('hidden');
            msgEl.textContent = t(outcomeKey, { tier: t(`tier${newTier}`) });
            msgEl.className = `gambler-result-msg ${success ? 'success' : 'fail'}`;
            addLog(t('logSkillImpact', { outcome: msgEl.textContent }), 'system');
            setTimeout(() => {
                if (epoch === gameEpoch) close();
            }, 1500);
        };

        // --- Convert ---
        convertBtn.onclick = () => {
            optionsEl.classList.add('hidden');
            conversionEl.classList.remove('hidden');
            showSkillChoices(conversionEl, player, skillManager.getExchangeOptions(player, tier), close);
        };
    });
}

// ====================== Button Event Listeners ======================
document.getElementById('btn-pass').addEventListener('click', () => {
    if (!canAct()) return;
    showConfirm('pass', [captureGoal > 0 ? 'confirmPassRace' : 'confirmPass'], () => {
        if (!canAct()) return;
        if (gameMode === 'online') {
            wsSend('pass', {});
        }
        applyPass();
    });
});

document.getElementById('btn-resign').addEventListener('click', () => {
    showConfirm('resign', ['confirmResign'], resignGame);
});

document.getElementById('btn-territory').addEventListener('click', () => {
    calculateScore();
    showingTerritory = !showingTerritory;
    drawBoard();
});

document.getElementById('btn-accept-score').addEventListener('click', () => {
    if (gamePhase !== 'scoring' || isWaitingForScore()) return;
    if (gameMode === 'online') {
        wsSend('accept_score', { marks: getDeadMarks() });
    }
    acceptScore(gameMode === 'online' ? myColor : currentPlayer);
});

document.getElementById('btn-resume-game').addEventListener('click', () => {
    if (gamePhase !== 'scoring' || isWaitingForScore()) return;
    if (gameMode === 'online') {
        wsSend('resume_game', {});
    }
    applyResumeGame();
});

function returnToLobby() {
    gameEpoch++;
    gamePhase = 'finished';
    clearMoveTimer();
    closeAllModals();
    skillManager.resetAll();
    disconnect();
    document.getElementById('game-container').classList.add('hidden');
    document.getElementById('lobby').classList.remove('hidden');
    document.getElementById('btn-return-lobby').classList.add('hidden');
    showLobbySection('lobby-menu');
    gameMode = 'local';
    syncLobbyMusic();
}

document.getElementById('btn-play-again').addEventListener('click', () => {
    if (gameMode === 'online') {
        // The server starts the next game once both players have asked for it
        wsSend('rematch', {});
        document.getElementById('btn-play-again').disabled = true;
        setRematchStatus('rematchWaiting');
        return;
    }
    initGame();
});

function setRematchStatus(key) {
    const el = document.getElementById('rematch-status');
    el.textContent = t(key);
    el.setAttribute('data-i18n', key);
    el.classList.remove('hidden');
}

function resetRematchUI() {
    document.getElementById('rematch-status').classList.add('hidden');
    const btn = document.getElementById('btn-play-again');
    btn.disabled = false;
    btn.classList.remove('hidden');
}

document.getElementById('btn-return-lobby').addEventListener('click', () => {
    if ((gamePhase === 'playing' || gamePhase === 'drawing') && turnCount > 1) {
        showConfirm('resign', ['confirmLobbyResign'], resignGame);
    } else {
        returnToLobby();
    }
});

document.getElementById('btn-modal-return-lobby').addEventListener('click', returnToLobby);

function showModal(titleKey, contentHtml) {
    const titleEl = document.getElementById('modal-title');
    titleEl.innerText = t(titleKey);
    titleEl.setAttribute('data-i18n', titleKey);
    
    document.getElementById('modal-score').innerHTML = contentHtml;
    document.getElementById('game-over-modal').classList.remove('hidden');
}

// ====================== Skill Button Listeners ======================
document.getElementById('btn-show-log').addEventListener('click', () => {
    document.getElementById('log-modal').classList.remove('hidden');
});

document.getElementById('btn-close-log').addEventListener('click', () => {
    document.getElementById('log-modal').classList.add('hidden');
});

// ====================== Modals ======================
/** Asks for confirmation. Takes i18n keys, one per line of the message. */
function showConfirm(titleKey, messageKeys, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-modal-title');
    const bodyEl = document.getElementById('confirm-modal-body');

    titleEl.textContent = t(titleKey);
    titleEl.setAttribute('data-i18n', titleKey);

    bodyEl.replaceChildren(...messageKeys.map(key => {
        const line = document.createElement('p');
        line.textContent = t(key);
        line.setAttribute('data-i18n', key);
        return line;
    }));
    
    const btnYes = document.getElementById('btn-confirm-yes');
    const btnNo = document.getElementById('btn-confirm-no');
    
    // Cleanup previous listeners
    const newBtnYes = btnYes.cloneNode(true);
    const newBtnNo = btnNo.cloneNode(true);
    btnYes.parentNode.replaceChild(newBtnYes, btnYes);
    btnNo.parentNode.replaceChild(newBtnNo, btnNo);
    
    newBtnYes.addEventListener('click', () => {
        modal.classList.add('hidden');
        if (onConfirm) onConfirm();
    });
    
    newBtnNo.addEventListener('click', () => {
        modal.classList.add('hidden');
    });
    
    modal.classList.remove('hidden');
}

// ====================== Test Mode Actions ======================
function populateSkillDropdown() {
    const select = document.getElementById('select-skill-test');
    if (!select) return;

    // Clear existing options except placeholder
    while (select.options.length > 1) {
        select.remove(1);
    }

    const allSkills = Object.keys(skillManager.skills).sort();
    allSkills.forEach(id => {
        const meta = skillMeta[id];
        const option = document.createElement('option');
        option.value = id;
        const icon = meta ? meta.icon + ' ' : '';
        const tier = meta ? ` (T${meta.tier})` : '';
        option.textContent = icon + t(skillManager.skills[id].nameKey) + tier;
        select.appendChild(option);
    });
}

document.getElementById('btn-add-skill-test').addEventListener('click', () => {
    const select = document.getElementById('select-skill-test');
    select.classList.toggle('hidden');
});

document.getElementById('select-skill-test').addEventListener('change', (e) => {
    const skillId = e.target.value;
    if (!skillId) return;

    // Online the hand on screen is always mine, whoever is to move
    const player = gameMode === 'online' ? myColor : currentPlayer;
    gainSkill(player, skillId);
    addLog(t('drewLabel', { player: getPlayerLabel(player), skill: t(skillManager.skills[skillId].nameKey) }), 'system');
    
    // Hide and reset select
    e.target.selectedIndex = 0;
    e.target.classList.add('hidden');
});

// Don't auto-init; lobby handles it
