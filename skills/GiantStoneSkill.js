/**
 * Shared behaviour of skills that drop a 2×2 stone. The clicked cell is the
 * top-left corner. Whatever is underneath gets crushed.
 */
class GiantStoneSkill extends BaseSkill {
    constructor(id, nameKey, descKey, tier) {
        super(id, nameKey, descKey, tier);
        this.endsTurn = true;
        this.isImmortal = false; // Immortal stones become Squatters
    }

    fitsOnBoard(x, y) {
        return x < BOARD_SIZE - 1 && y < BOARD_SIZE - 1;
    }

    isValidTarget(x, y, step, selectionHistory) {
        return this.fitsOnBoard(x, y) && !squareCells(x, y, 2).some(c => isSquatter(c.x, c.y));
    }

    /** Hooks for visual effects. `before` is the board as it was. */
    animateLanding(cells, color, before) {}
    animateBreak(cells, color) {}

    async applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const p = currentPlayer;
        const cells = squareCells(targetX, targetY, 2);
        const effects = manager.activeEffects;

        const before = cloneBoard(board);
        const crushed = crushInto(cells, p);
        if (this.isImmortal) {
            cells.forEach(({ x, y }) => effects.squatters.push({ x, y, color: p }));
        }
        effects.giantStones.push({ x: targetX, y: targetY, color: p, isSquatter: this.isImmortal });
        captureAround(cells, p);
        this.animateLanding(cells, p, before);

        playSkillSound('impact'); // loud crush
        const gameBoard = board;
        await new Promise(resolve => setTimeout(resolve, 100));
        if (board !== gameBoard) return; // The game was abandoned meanwhile
        playStoneSound();

        // A giant stone without liberties is taken away as a whole
        const { x, y } = cells[0];
        if (board[x][y] === p) {
            const group = getGroup(x, y);
            if (group.liberties.length === 0 && !group.hasSquatter) {
                destroyStones(cells);
                this.animateBreak(cells, p);
            }
        }

        drawBoard();
        updateUI();
        logSkill(p, this, [cells[0]], crushed > 0 ? t('logCrushed', { count: crushed }) : '');
    }

    getAffectedCells(x, y, step, selectionHistory) {
        return squareCells(x, y, 2);
    }
}

window.GiantStoneSkill = GiantStoneSkill;
