class DustStoneSkill extends BaseSkill {
    constructor() {
        super('dust_stone', 'skillDustStone', 'skillDustStoneDesc', SkillTier.TIER1);
    }

    isValidTarget(x, y, step, selectionHistory) {
        return board[x][y] === opponentOf(currentPlayer) && !isSquatter(x, y);
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const before = cloneBoard(board);
        const removed = destroyStones([{ x: targetX, y: targetY }]);
        const duration = playDustStorm(targetX, targetY, 1, stonesGoneSince(before));
        drawBoard();
        manager.highlightCells(removed, HighlightStyle.REMOVED, duration);
    }
}

window.DustStoneSkill = DustStoneSkill;
