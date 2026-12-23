/**
 * Shared behaviour of skills that place several stones one after another in a
 * single turn. Subclasses decide which cells may be picked; suicide is only
 * checked once every stone is down.
 */
class MultiPlacementSkill extends BaseSkill {
    constructor(id, nameKey, descKey, tier) {
        super(id, nameKey, descKey, tier);
        this.endsTurn = true;
        this.placementDelay = 200; // ms between stones, for visual/audio clarity
    }

    isValidTarget(x, y, step, selectionHistory) {
        if (board[x][y] !== EMPTY) return false;
        if (selectionHistory && selectionHistory.some(pos => pos.x === x && pos.y === y)) return false;
        return !window.skillManager.isAreaBlocked(x, y, currentPlayer);
    }

    /** The cells to fill, in order. By default exactly the ones that were clicked. */
    getPlacements(selectionHistory) {
        return selectionHistory;
    }

    async applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const p = currentPlayer;
        const stones = this.getPlacements(selectionHistory);
        const captured = [];
        const gameBoard = board;

        for (let i = 0; i < stones.length; i++) {
            if (i > 0) await new Promise(resolve => setTimeout(resolve, this.placementDelay));
            if (board !== gameBoard) return; // The game was abandoned meanwhile
            captured.push(...placeStone(stones[i].x, stones[i].y, p));
            playStoneSound();
            drawBoard();
            updateUI();
        }
        removeSuicides(stones, p);

        manager.highlightCells(captured, HighlightStyle.REMOVED);
        drawBoard();
        updateUI();
        logSkill(p, this, stones);
    }
}

window.MultiPlacementSkill = MultiPlacementSkill;
