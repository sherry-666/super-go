class ExcuseMeSkill extends BaseSkill {
    constructor() {
        super('excuse_me', 'skillExcuseMe', 'skillExcuseMeDesc', SkillTier.TIER1);
    }

    getTotalSteps() {
        return 2;
    }

    getHighlightStyle(step) {
        return step === 1 ? HighlightStyle.OWN_STONE : super.getHighlightStyle(step);
    }

    isValidTarget(x, y, step, selectionHistory) {
        if (isSquatter(x, y)) return false;
        const opponentColor = opponentOf(currentPlayer);

        if (step === 1) {
            // Select own stone next to an enemy stone that can be moved
            return board[x][y] === currentPlayer &&
                getNeighbors(x, y).some(([nx, ny]) => board[nx][ny] === opponentColor && !isSquatter(nx, ny));
        }
        // Select enemy stone adjacent to the selected own stone
        const selected = selectionHistory[0];
        return board[x][y] === opponentColor &&
            getNeighbors(selected.x, selected.y).some(([nx, ny]) => nx === x && ny === y);
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const swapped = [selectionHistory[0], { x: targetX, y: targetY }];
        swapCells(swapped[0], swapped[1]);
        playStoneSound();

        // Resolve captures and suicides triggered by the swap
        const captured = resolveAllCaptures(currentPlayer);

        drawBoard();
        manager.highlightCells(swapped, HighlightStyle.OWN_STONE);
        manager.highlightCells(captured, HighlightStyle.REMOVED);
    }
}

window.ExcuseMeSkill = ExcuseMeSkill;
