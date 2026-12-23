class DibsSkill extends GiantStoneSkill {
    constructor() {
        super('dibs', 'skillDibs', 'skillDibsDesc', SkillTier.TIER3);
    }

    isValidTarget(x, y, step, selectionHistory) {
        // Needs a completely free 2x2 area outside any construction zone
        return this.fitsOnBoard(x, y) && squareCells(x, y, 2).every(c =>
            board[c.x][c.y] === EMPTY && !window.skillManager.isAreaBlocked(c.x, c.y, currentPlayer));
    }

    getHighlightStyle() {
        return {
            borderColor: 'rgba(255, 50, 50, 1)',
            glowColor: 'rgba(255, 50, 50, 0.8)'
        };
    }
}

window.DibsSkill = DibsSkill;
