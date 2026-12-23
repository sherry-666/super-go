class VoidStoneSkill extends BaseSkill {
    constructor() {
        super('void_stone', 'skillVoidStone', 'skillVoidStoneDesc', SkillTier.TIER3);
        this.isSecret = true;  // Don't broadcast skill usage to the opponent
        this.endsTurn = false; // Player still places their normal stone after
        this.isCopyable = false;
    }

    isValidTarget(x, y, step, selectionHistory) {
        // Must be an empty cell that doesn't already have one of the player's void stones.
        // An enemy void stone doesn't block it: that would give its position away.
        return board[x][y] === EMPTY &&
            !window.skillManager.activeEffects.voidStones.some(vs =>
                vs.x === x && vs.y === y && vs.owner === currentPlayer);
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const p = currentPlayer;

        // Register the void stone — it does NOT appear on `board`
        manager.activeEffects.voidStones.push({ x: targetX, y: targetY, owner: p });

        // No stone sound / visual yet — it's hidden
        drawBoard();

        if (canSeeSecretsOf(p)) logSkill(p, this, [{ x: targetX, y: targetY }]);
    }

    getHighlightStyle() {
        return {
            borderColor: 'rgba(150, 100, 255, 0.8)',
            glowColor: 'rgba(150, 100, 255, 0.5)'
        };
    }
}

window.VoidStoneSkill = VoidStoneSkill;
