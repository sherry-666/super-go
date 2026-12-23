class TripleSalvoSkill extends MultiPlacementSkill {
    constructor() {
        super('triple_salvo', 'skillTripleSalvo', 'skillTripleSalvoDesc', SkillTier.TIER3);
    }

    getTotalSteps() {
        return 2;
    }

    hasValidTargets(board, currentPlayer) {
        // Is there a straight run of 3 playable cells?
        const playable = (x, y) => isInsideBoard(x, y) && super.isValidTarget(x, y, 1, []);
        return squareCells(0, 0, board.length).some(({ x, y }) =>
            playable(x, y) && (
                (playable(x + 1, y) && playable(x + 2, y)) ||
                (playable(x, y + 1) && playable(x, y + 2))
            ));
    }

    isValidTarget(x, y, step, selectionHistory) {
        if (!super.isValidTarget(x, y, step, selectionHistory)) return false;
        if (step === 2) {
            const first = selectionHistory[0];
            const dx = Math.abs(x - first.x);
            const dy = Math.abs(y - first.y);
            // Must be exactly 2 units away and in a straight line
            if (!((dx === 2 && dy === 0) || (dx === 0 && dy === 2))) return false;
            // The cell in between must be playable too
            return super.isValidTarget((x + first.x) / 2, (y + first.y) / 2, 1, []);
        }
        return true;
    }

    getPlacements([start, end]) {
        const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
        return [start, mid, end];
    }

    getAffectedCells(x, y, step, selectionHistory) {
        return step === 2 ? this.getPlacements([selectionHistory[0], { x, y }]) : [{ x, y }];
    }
}

window.TripleSalvoSkill = TripleSalvoSkill;
