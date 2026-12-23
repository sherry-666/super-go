class PentaKillSkill extends MultiPlacementSkill {
    constructor() {
        super('penta_kill', 'skillPentaKill', 'skillPentaKillDesc', SkillTier.TIER5);
    }

    getTotalSteps() {
        return 5;
    }
}

window.PentaKillSkill = PentaKillSkill;
