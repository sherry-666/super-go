class DustStoneSkill extends BaseSkill {
    constructor() {
        super('dust_stone', 'skillDustStone', 'skillDustStoneDesc', SkillTier.TIER1);
    }

    isValidTarget(x, y, step, selectionHistory) {
        return board[x][y] === opponentOf(currentPlayer) && !isSquatter(x, y);
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const removed = destroyStones([{ x: targetX, y: targetY }]);
        drawBoard();
        manager.highlightCells(removed, HighlightStyle.REMOVED);
    }
}

window.DustStoneSkill = DustStoneSkill;
