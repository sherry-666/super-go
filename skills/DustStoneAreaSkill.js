/**
 * Shared behaviour of the larger Dust & Stones skills: clears a size×size
 * square, both colours alike. The clicked cell is the square's top-left corner.
 */
class DustStoneAreaSkill extends BaseSkill {
    constructor(id, nameKey, descKey, tier, size) {
        super(id, nameKey, descKey, tier);
        this.size = size;
    }

    isValidTarget(x, y, step, selectionHistory) {
        return x <= BOARD_SIZE - this.size && y <= BOARD_SIZE - this.size;
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const before = cloneBoard(board);
        const removed = destroyStones(this.getAffectedCells(targetX, targetY));
        const duration = playDustStorm(targetX, targetY, this.size, stonesGoneSince(before));
        drawBoard();
        manager.highlightCells(removed, HighlightStyle.REMOVED, duration);
    }

    getAffectedCells(x, y, step, selectionHistory) {
        return squareCells(x, y, this.size);
    }
}

window.DustStoneAreaSkill = DustStoneAreaSkill;
