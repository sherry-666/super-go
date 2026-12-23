class DoubleTapSkill extends MultiPlacementSkill {
    constructor() {
        super('double_tap', 'skillDoubleTap', 'skillDoubleTapDesc', SkillTier.TIER1);
        this.placementDelay = 300;
    }

    getTotalSteps() {
        return 2;
    }

    hasValidTargets(board, currentPlayer) {
        // Is there at least one playable cell with a playable neighbour?
        const playable = ({ x, y }) => this.isValidTarget(x, y, 1, []);
        return squareCells(0, 0, board.length).some(cell =>
            playable(cell) && getNeighbors(cell.x, cell.y).some(([x, y]) => playable({ x, y })));
    }

    isValidTarget(x, y, step, selectionHistory) {
        if (!super.isValidTarget(x, y, step, selectionHistory)) return false;
        if (step === 2) {
            // Second stone must be strictly adjacent to the first
            const first = selectionHistory[0];
            return Math.abs(x - first.x) + Math.abs(y - first.y) === 1;
        }
        return true;
    }

    getHighlightStyle(step) {
        if (step === 1) {
            return {
                borderColor: 'rgba(255, 100, 0, 0.8)', // Orange for step 1
                glowColor: 'rgba(255, 100, 0, 0.6)'
            };
        } else {
            return {
                borderColor: 'rgba(255, 50, 50, 0.8)', // Red/Orange for contiguous step 2
                glowColor: 'rgba(255, 50, 50, 0.6)'
            };
        }
    }
}

// Make globally available
window.DoubleTapSkill = DoubleTapSkill;
