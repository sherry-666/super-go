class SurpriseSkill extends BaseSkill {
    constructor() {
        super('surprise', 'skillSurprise', 'skillSurpriseDesc', SkillTier.TIER2);
        this.isSecret = true;  // Don't announce to the opponent
        this.endsTurn = true;  // Ends the turn after placing
        this.isCopyable = false;
    }

    isValidTarget(x, y, step, selectionHistory) {
        // It passes for an ordinary stone, so it has to be an ordinary legal move
        return getMoveError(x, y, currentPlayer) === null;
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const p = currentPlayer;

        // Place the stone — looks (and captures) like a regular stone
        const captured = placeStone(targetX, targetY, p);
        // The stone may already be gone if it captured another trap
        if (board[targetX][targetY] === p) {
            manager.activeEffects.surpriseStones.push({ x: targetX, y: targetY, owner: p });
        }

        playStoneSound();
        drawBoard();

        if (canSeeSecretsOf(p)) {
            logSkill(p, this, [{ x: targetX, y: targetY }]);
        } else {
            logMove(p, targetX, targetY, captured.length);
        }
    }

    getHighlightStyle() {
        return {
            borderColor: 'rgba(255, 200, 0, 0.9)',
            glowColor: 'rgba(255, 200, 0, 0.6)'
        };
    }
}

window.SurpriseSkill = SurpriseSkill;
