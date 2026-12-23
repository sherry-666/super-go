class AdhdSkill extends BaseSkill {
    constructor() {
        super('adhd', 'skillAdhd', 'skillAdhdDesc', SkillTier.TIER1);
    }

    getTotalSteps() {
        return 0; // Immediate effect
    }

    hasValidTargets(board, currentPlayer) {
        return true; 
    }

    applyEffect(step, targetX, targetY, selectionHistory, manager) {
        const p = currentPlayer;
        const opponentColor = p === BLACK ? WHITE : BLACK;
        
        if (!manager.activeEffects.extraMoves) {
            manager.activeEffects.extraMoves = { 1: 0, 2: 0 };
        }
        
        // Caster gets an extra move right now
        manager.activeEffects.extraMoves[p]++;
        // Opponent will get an extra move on their upcoming turn
        manager.activeEffects.extraMoves[opponentColor]++;

        playSkillSound('energy');
        showSkillPopup(t('skillSuccessMsg'));
        addLog(t('logAdhd', { player: getPlayerLabel(p) }), logTypeOf(p));
    }
}

// Make globally available
window.AdhdSkill = AdhdSkill;
