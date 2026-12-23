class TripleKillSkill extends MultiPlacementSkill {
    constructor() {
        super('triple_kill', 'skillTripleKill', 'skillTripleKillDesc', SkillTier.TIER4);
    }

    getTotalSteps() {
        return 3;
    }
}

window.TripleKillSkill = TripleKillSkill;
