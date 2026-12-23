class FlashMoveSkill extends BaseSkill {
    constructor() {
        super('flash_move', 'skillFlashMove', 'skillFlashMoveDesc', SkillTier.TIER1);
    }

    getTotalSteps() {
        return 2;
    }

    getHighlightStyle(step) {
        return step === 1 ? HighlightStyle.OWN_STONE : super.getHighlightStyle(step);
    }

    isValidTarget(x, y, step, selectionHistory) {
        if (step === 1) {
            return board[x][y] === currentPlayer && !isSquatter(x, y);
        }
        const from = selectionHistory[0];
        if (board[x][y] !== EMPTY || !this.isInFlashRange(from.x, from.y, x, y)) return false;
        if (window.skillManager.isAreaBlocked(x, y, currentPlayer)) return false;

        // Simulate the move on a scratch board to check for 禁点 (suicide)
        const withoutStone = cloneBoard(board);
        withoutStone[from.x][from.y] = EMPTY;
        return !simulatePlacement(x, y, currentPlayer, withoutStone).isSuicide;
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const target = { x: targetX, y: targetY };
        swapCells(selectionHistory[0], target);

        // Resolve captures and suicides on the whole board
        const captured = resolveAllCaptures(currentPlayer);

        drawBoard();
        manager.highlightCells([target], HighlightStyle.OWN_STONE);
        manager.highlightCells(captured, HighlightStyle.REMOVED);
    }

    isInFlashRange(fromX, fromY, toX, toY) {
        return Math.abs(toX - fromX) <= 2 && Math.abs(toY - fromY) <= 2;
    }
}

window.FlashMoveSkill = FlashMoveSkill;
