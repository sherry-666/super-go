class SkillManager {
    constructor() {
        this.skills = {};
        this.cancelActiveSkill();
        this.resetAll();

        this.registerSkill(new DustStoneSkill());
        this.registerSkill(new DustStoneMediumSkill());
        this.registerSkill(new DustStoneLargeSkill());
        this.registerSkill(new DustStoneGiantSkill());
        this.registerSkill(new DustStoneAnnihilationSkill());
        this.registerSkill(new ExcuseMeSkill());
        this.registerSkill(new FlashMoveSkill());
        this.registerSkill(new YoinkSkill());
        this.registerSkill(new NoSlackingSkill());
        this.registerSkill(new OopsSkill());
        this.registerSkill(new DoubleTapSkill());
        this.registerSkill(new BlindfoldSkill());
        this.registerSkill(new MirageSkill());
        this.registerSkill(new TripleSalvoSkill());
        this.registerSkill(new DibsSkill());
        this.registerSkill(new DeepMistSkill());
        this.registerSkill(new VoidRealmSkill());
        this.registerSkill(new ComingThroughSkill());
        this.registerSkill(new EternalNightSkill());
        this.registerSkill(new TheSquatterSkill());
        this.registerSkill(new TripleKillSkill());
        this.registerSkill(new PentaKillSkill());
        this.registerSkill(new CopycatSkill());
        this.registerSkill(new SurpriseSkill());
        this.registerSkill(new VoidStoneSkill());
        this.registerSkill(new UnderConstructionSkill());
        this.registerSkill(new IllegalConstructionSkill());
        this.registerSkill(new KOHunterSkill(1));
        this.registerSkill(new KOHunterSkill(2));
        this.registerSkill(new KOHunterSkill(3));
        this.registerSkill(new KOHunterSkill(4));
        this.registerSkill(new KOHunterSkill(5));
        this.registerSkill(new SoulReaperSkill(1));
        this.registerSkill(new SoulReaperSkill(2));
        this.registerSkill(new SoulReaperSkill(3));
        this.registerSkill(new SoulReaperSkill(4));
        this.registerSkill(new SoulReaperSkill(5));
        this.registerSkill(new GamblerSkill(1));
        this.registerSkill(new GamblerSkill(2));
        this.registerSkill(new GamblerSkill(3));
        this.registerSkill(new GamblerSkill(4));
        this.registerSkill(new GamblerSkill(5));
        this.registerSkill(new AdhdSkill());
    }

    addTransientHighlight(x, y, style, durationMs = 2500, delayMs = 0) {
        const id = Date.now() + Math.random();
        this.transientHighlights.push({ id, x, y, style, showFrom: performance.now() + delayMs });
        
        // Remove after duration
        setTimeout(() => {
            this.transientHighlights = this.transientHighlights.filter(h => h.id !== id);
            if (typeof drawBoard === 'function') drawBoard();
        }, delayMs + durationMs);
    }

    /** `delayMs` keeps the rings from showing before a visual effect has run its course. */
    highlightCells(cells, style, delayMs = 0) {
        cells.forEach(({ x, y }) => this.addTransientHighlight(x, y, style, undefined, delayMs));
    }

    registerSkill(skill) {
        this.skills[skill.id] = skill;
    }

    // --- Hand Management ---

    /**
     * KO Hunter and Soul Reaper always come at the level their player has reached.
     */
    resolveSkillId(player, skillId) {
        if (skillId.startsWith('ko_hunter_')) return `ko_hunter_${this.koHunterLevel[player]}`;
        if (skillId.startsWith('soul_reaper_')) return `soul_reaper_${this.soulReaperLevel[player]}`;
        return skillId;
    }

    addSkillToHand(player, skillId) {
        this.playerHands[player].push(this.resolveSkillId(player, skillId));
    }

    removeSkillFromHand(player, skillId) {
        const idx = this.playerHands[player].indexOf(skillId);
        if (idx !== -1) this.playerHands[player].splice(idx, 1);
    }

    playerHasSkill(player, skillId) {
        return this.playerHands[player] && this.playerHands[player].includes(skillId);
    }

    isAdaptiveSkill(skillId) {
        return ['ko_hunter_', 'soul_reaper_', 'gambler_'].some(prefix => skillId.startsWith(prefix));
    }

    /** All skills of one tier that are of use on the current board. */
    getSkillsOfTier(tier) {
        return Object.keys(this.skills).filter(id =>
            this.skills[id].tier === tier && this.skills[id].isAvailableOnBoard(BOARD_SIZE));
    }

    /**
     * Picks `count` random skills from `pool`. Skills the player already owns
     * are only used to fill up when there aren't enough others.
     */
    pickRandomSkills(player, pool, count) {
        const shuffle = list => {
            for (let i = list.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [list[i], list[j]] = [list[j], list[i]];
            }
            return list;
        };
        const unowned = pool.filter(id => !this.playerHasSkill(player, id));
        const owned = pool.filter(id => this.playerHasSkill(player, id));
        return shuffle([...shuffle(unowned), ...shuffle(owned)].slice(0, count));
    }

    /**
     * Skills offered to a player in a draw round. The adaptive skills join the
     * Tier 1 pool: they are drawn as a starter card and climb the tiers themselves.
     */
    getDrawOptions(player, count = 3, tier = 1) {
        const pool = this.getSkillsOfTier(tier)
            .filter(id => tier === 1 || !this.isAdaptiveSkill(id))
            .map(id => this.resolveSkillId(player, id));
        return this.pickRandomSkills(player, pool, count);
    }

    /**
     * Skills offered when Gambler, KO Hunter or Soul Reaper is cashed in.
     * Those three never turn into each other or themselves.
     */
    getExchangeOptions(player, tier) {
        const pool = this.getSkillsOfTier(tier).filter(id => !this.isAdaptiveSkill(id));
        return this.pickRandomSkills(player, pool, 2);
    }

    /**
     * Called when a player captures stones.
     * A "Ko capture" in our context is the SECOND capture in a reciprocal sequence.
     */
    notifyCapture(player, count, playedPos, capturedPos) {
        if (count === 1 && playedPos && capturedPos) {
            const opponent = player === 1 ? 2 : 1;
            const oppLast = this.lastCaptureByPlayer[opponent];

            // If opponent's last capture was at my played position, 
            // AND my capture is at their played position -> it's a reciprocal Ko capture.
            if (oppLast && 
                oppLast.capturedPos.x === playedPos.x && oppLast.capturedPos.y === playedPos.y &&
                oppLast.playedPos.x === capturedPos.x && oppLast.playedPos.y === capturedPos.y) {
                
                this.koCaptures[player]++;
                const currentLevel = this.koHunterLevel[player];
                
                if (currentLevel < 5 && this.koCaptures[player] >= 2) {
                    this.koCaptures[player] = 0;
                    this.upgradeKOHunter(player);
                } else if (this.playerHasSkillPrefix(player, 'ko_hunter_')) {
                    // Only show progress if not yet at max tier
                    if (currentLevel < 5 && typeof addLog === 'function') {
                        addLog(t('koHunterProgress', { count: this.koCaptures[player] }), 'system');
                    }
                }
            }
            
            // Record this capture
            this.lastCaptureByPlayer[player] = { playedPos, capturedPos };
        } else if (count > 1) {
            this.lastCaptureByPlayer[player] = null;
        }

        // Soul Reaper feeds on every capture, whichever side made it
        if (count > 0) {
            [1, 2].forEach(p => this.feedSoulReaper(p, count));
        }
    }

    feedSoulReaper(player, count) {
        if (!this.playerHasSkillPrefix(player, 'soul_reaper_') || this.soulReaperLevel[player] >= 5) return;
        this.soulReaperCaptures[player] += count;
        while (this.soulReaperLevel[player] < 5 && this.soulReaperCaptures[player] >= 10) {
            this.soulReaperCaptures[player] -= 10;
            this.upgradeSoulReaper(player);
        }
        if (this.soulReaperLevel[player] < 5) {
            addLog(t('soulReaperProgress', { count: this.soulReaperCaptures[player] }), 'system');
        }
    }

    upgradeKOHunter(player) {
        const oldLevel = this.koHunterLevel[player];
        const newLevel = oldLevel + 1;
        this.koHunterLevel[player] = newLevel;

        const oldId = `ko_hunter_${oldLevel}`;
        const newId = `ko_hunter_${newLevel}`;

        // Upgrade all in hand
        if (this.playerHands[player]) {
            for (let i = 0; i < this.playerHands[player].length; i++) {
                if (this.playerHands[player][i] === oldId) {
                    this.playerHands[player][i] = newId;
                }
            }
        }

        if (typeof addLog === 'function') {
            addLog(t('koHunterUpgrade', { tier: t(`tier${newLevel}`) }), 'system');
        }
        if (typeof updateSkillUI === 'function') updateSkillUI();
    }

    upgradeSoulReaper(player) {
        const oldLevel = this.soulReaperLevel[player];
        const newLevel = oldLevel + 1;
        this.soulReaperLevel[player] = newLevel;

        const oldId = `soul_reaper_${oldLevel}`;
        const newId = `soul_reaper_${newLevel}`;

        // Upgrade all in hand
        if (this.playerHands[player]) {
            for (let i = 0; i < this.playerHands[player].length; i++) {
                if (this.playerHands[player][i] === oldId) {
                    this.playerHands[player][i] = newId;
                }
            }
        }

        if (typeof addLog === 'function') {
            addLog(t('soulReaperUpgrade', { tier: t(`tier${newLevel}`) }), 'system');
        }
        if (typeof updateSkillUI === 'function') updateSkillUI();
    }

    playerHasSkillPrefix(player, prefix) {
        return this.playerHands[player] && this.playerHands[player].some(id => id.startsWith(prefix));
    }

    resetTurn(playerId) {
        this.skillUsedThisTurn[playerId] = false;
        this.lastSkillUsed[playerId] = null; // Clear so Copycat only sees *this turn's* usage
        this.cancelActiveSkill();
    }

    /** Everything that must not carry over from one game to the next. BLACK=1, WHITE=2 */
    resetAll() {
        this.cancelActiveSkill();
        this.isApplyingEffect = false; // Lock clicks during async skill animations
        this.skillUsedThisTurn = { 1: false, 2: false };
        this.lastSkillUsed = { 1: null, 2: null };
        this.playerHands = { 1: [], 2: [] }; // Skills owned, ready to use
        this.activeEffects = {
            extraMoves: { 1: 0, 2: 0 },
            noSlacking: null,
            oops: null,
            blindfolds: [],
            giantStones: [],
            squatters: [],
            surpriseStones: [],
            voidStones: [],
            underConstruction: [],
            illegalConstructions: []
        };
        this.transientHighlights = [];
        this.koCaptures = { 1: 0, 2: 0 };
        this.koHunterLevel = { 1: 1, 2: 1 };
        this.lastCaptureByPlayer = { 1: null, 2: null };
        this.soulReaperCaptures = { 1: 0, 2: 0 };
        this.soulReaperLevel = { 1: 1, 2: 1 };
    }

    /**
     * The skill that actually takes effect when `player` uses `skillId`: Copycat
     * stands in for the opponent's last skill. Null if there is nothing to copy.
     */
    getEffectiveSkill(skillId, player) {
        if (skillId !== 'copycat') return this.skills[skillId] || null;
        const copied = this.skills[this.lastSkillUsed[opponentOf(player)]];
        return copied && copied.isCopyable ? copied : null;
    }

    /** Bookkeeping once a skill card has been played, by either side. */
    consumeSkill(player, skillId) {
        this.skillUsedThisTurn[player] = true;
        if (skillId !== 'copycat') this.lastSkillUsed[player] = skillId;
        this.removeSkillFromHand(player, skillId);
    }

    /**
     * Runs a skill's effect with input locked. Returns false if the game was
     * abandoned during the animation, in which case there is nothing left to do.
     */
    async runEffect(skill, history) {
        const epoch = gameEpoch;
        const target = history ? history[history.length - 1] : { x: null, y: null };
        this.isApplyingEffect = true;
        try {
            await skill.applyEffect(skill.getTotalSteps(), target.x, target.y, history, this);
        } catch (err) {
            console.error(`[SkillManager] Error in ${skill.id}.applyEffect:`, err);
        }
        if (epoch !== gameEpoch) return false;
        this.isApplyingEffect = false;
        return true;
    }

    async toggleSkill(skillId, isOnlineGame, wsSendCallback) {
        if (this.activeSkillSourceId === skillId) {
            this.cancelActiveSkill();
            return { applied: false };
        }

        const p = currentPlayer;
        const skill = this.getEffectiveSkill(skillId, p);
        if (!skill) return { applied: false };

        if (skill.getTotalSteps() > 0) {
            this.activeSkill = skill;
            // Differs from activeSkill.id when Copycat is copying: this is the card to use up
            this.activeSkillSourceId = skillId;
            this.skillStep = 1;
            this.skillHistory = [];
            return { applied: false };
        }

        if (!await this.runEffect(skill, null)) return { applied: false };
        this.consumeSkill(p, skillId);
        this.cancelActiveSkill();
        if (isOnlineGame) wsSendCallback('skill', { skill: skillId });

        // Feedback for local player
        playSkillSound('impact');
        return { applied: true, skillId, endsTurn: skill.endsTurn };
    }

    cancelActiveSkill() {
        this.activeSkill = null;
        this.activeSkillSourceId = null;
        this.skillStep = 0;
        this.skillHistory = [];
    }

    async handleTargetClick(x, y, isOnlineGame, wsSendCallback) {
        if (!this.activeSkill) return { applied: false };

        const skill = this.activeSkill;
        if (!skill.isValidTarget(x, y, this.skillStep, this.skillHistory)) return { applied: false };

        if (this.skillStep < skill.getTotalSteps()) {
            this.skillHistory.push({ x, y });
            this.skillStep++;
            return true;
        }

        // The card is committed from here on: pressing Esc during the animation can't take it back
        const skillId = this.activeSkillSourceId;
        const p = currentPlayer;
        const history = [...this.skillHistory, { x, y }];
        this.consumeSkill(p, skillId);
        this.cancelActiveSkill();
        if (!await this.runEffect(skill, history)) return { applied: false };

        if (isOnlineGame) wsSendCallback('skill', { skill: skillId, history });

        // Feedback for local player
        playSkillSound('impact');
        return { applied: true, skillId, endsTurn: skill.endsTurn };
    }

    /**
     * Replays a skill the online opponent used. The board is mirrored on both
     * sides, so anything that isn't legal here didn't come from a fair client.
     */
    async applyRemoteSkill(skillId, history) {
        const p = currentPlayer;
        const skill = this.getEffectiveSkill(skillId, p);
        if (!skill || !this.isSkillUsable(skillId, board, p) || !this.areTargetsValid(skill, history)) {
            console.warn(`[SkillManager] Ignored illegal remote skill: ${skillId}`);
            return { applied: false };
        }

        this.consumeSkill(p, skillId);
        if (!skill.isSecret) {
            addLog(t('usedLabel', { player: getPlayerLabel(p), skill: t(this.skills[skillId].nameKey) }), 'system');
        }
        // Interactive skills were resolved on the caster's side, which sent the outcome as `skill_pick`
        if (!skill.isInteractive && !await this.runEffect(skill, history)) return { applied: false };

        // Opponent using a skill
        if (!skill.isSecret) {
            playSkillSound('impact');
            showSkillPopup(`${getPlayerLabel(p)}: ${t(this.skills[skillId].nameKey)}!`);
        }
        return { applied: true, skillId, endsTurn: skill.endsTurn, isSecret: skill.isSecret };
    }

    areTargetsValid(skill, history) {
        if (skill.getTotalSteps() === 0) return true;
        return Array.isArray(history) && history.length === skill.getTotalSteps() &&
            history.every((pos, i) => skill.isValidTarget(pos.x, pos.y, i + 1, history.slice(0, i)));
    }

    clearEffects(playerId) {
        if (this.activeEffects.noSlacking === playerId) {
            this.activeEffects.noSlacking = null;
        }
        if (this.activeEffects.oops === playerId) {
            this.activeEffects.oops = null;
        }
        // An extra stone that wasn't placed is lost
        this.activeEffects.extraMoves[playerId] = 0;
        // Blindfolds expire at the end of the opponent's turn (after they've suffered it)
        // Or at the end of the caster's next turn? 
        // "2 turns" usually means 2 of the opponent's response opportunities.
        // Let's decrement them when the TURN changes.
    }

    decrementEffects(finishedPlayerId) {
        if (!this.activeEffects.blindfolds) return;
        
        // If the player who just finished their turn is NOT the owner, 
        // it means they just played through one "fog turn".
        this.activeEffects.blindfolds.forEach(fog => {
            if (fog.owner !== finishedPlayerId) {
                fog.duration--;
            }
        });

        // Cleanup expired fogs
        this.activeEffects.blindfolds = this.activeEffects.blindfolds.filter(fog => fog.duration > 0);

        // Decrement under construction Duration
        if (this.activeEffects.underConstruction) {
            this.activeEffects.underConstruction.forEach(site => {
                if (site.owner !== finishedPlayerId) {
                    site.duration--;
                }
            });
            this.activeEffects.underConstruction = this.activeEffects.underConstruction.filter(site => site.duration > 0);
        }
        // Decrement illegal construction Duration
        if (this.activeEffects.illegalConstructions) {
            this.activeEffects.illegalConstructions.forEach(site => {
                if (site.owner !== finishedPlayerId) {
                    site.duration--;
                }
            });
            this.activeEffects.illegalConstructions = this.activeEffects.illegalConstructions.filter(site => site.duration > 0);
        }
    }

    isPointBlockedByIllegalConstruction(x, y, playerColor) {
        if (!this.activeEffects.illegalConstructions) return false;
        
        // EXCEPTION: The Squatter skill can override illegal construction zones.
        if (this.activeSkill && this.activeSkill.id === 'the_squatter') return false;

        // If an illegal construction zone exists at (x,y) and is NOT owned by playerColor, they are blocked.
        return this.activeEffects.illegalConstructions.some(zone => 
            zone.x === x && zone.y === y && zone.owner !== playerColor
        );
    }

    isAreaBlocked(x, y, playerColor) {
        // 1. Check global Under Construction (neither player can play)
        if (this.activeEffects.underConstruction?.some(site => site.x === x && site.y === y)) {
            return true;
        }
        // 2. Check Illegal Construction (unilateral blockade)
        if (this.isPointBlockedByIllegalConstruction(x, y, playerColor)) {
            return true;
        }
        return false;
    }

    isValidTargetHover(x, y) {
        if (!this.activeSkill) return false;
        return this.activeSkill.isValidTarget(x, y, this.skillStep, this.skillHistory);
    }

    getAffectedCells(x, y) {
        if (!this.activeSkill) return [];
        return this.activeSkill.getAffectedCells(x, y, this.skillStep, this.skillHistory);
    }

    getHighlightStyle() {
        if (!this.activeSkill) return null;
        return this.activeSkill.getHighlightStyle(this.skillStep);
    }

    isSkillUsable(skillId, board, player) {
        if (this.skillUsedThisTurn[player]) return false;
        if (!this.playerHasSkill(player, skillId)) return false;
        const skill = this.skills[skillId];
        if (!skill) return false;
        return skill.hasValidTargets(board, player);
    }

    getSkillById(skillId) {
        return this.skills[skillId] || null;
    }
}
