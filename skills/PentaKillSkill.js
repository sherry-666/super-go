class PentaKillSkill extends MultiPlacementSkill {
    constructor() {
        super('penta_kill', 'skillPentaKill', 'skillPentaKillDesc', SkillTier.TIER5);
        this.highlightDelay = METEOR_FALL;
    }

    getTotalSteps() {
        return 5;
    }

    animateStone(stone, index, color, capturedStones) {
        playMeteor(stone, index, color, capturedStones);
    }
}

window.PentaKillSkill = PentaKillSkill;
