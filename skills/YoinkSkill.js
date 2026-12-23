class YoinkSkill extends BaseSkill {
    constructor() {
        super('yoink', 'skillYoink', 'skillYoinkDesc', SkillTier.TIER1);
    }

    isValidTarget(x, y, step, selectionHistory) {
        // Can only retract your own stone
        return board[x][y] === currentPlayer && !isSquatter(x, y);
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        // The stone goes back to the player's hand, so it is not a prisoner
        removeStone(targetX, targetY);
        drawBoard();
        manager.highlightCells([{ x: targetX, y: targetY }], HighlightStyle.REMOVED);
    }

    getHighlightStyle(step) {
        // Blue ring for selecting own stone
        return {
            borderColor: 'rgba(0, 100, 255, 0.8)',
            glowColor: 'rgba(0, 100, 255, 0.6)'
        };
    }
}

// Make globally available if not using modules
window.YoinkSkill = YoinkSkill;
