class TheSquatterSkill extends GiantStoneSkill {
    constructor() {
        super('the_squatter', 'skillTheSquatter', 'skillTheSquatterDesc', SkillTier.TIER5);
        this.isImmortal = true;
    }

    getHighlightStyle() {
        return {
            borderColor: 'rgba(255, 215, 0, 1)',
            glowColor: 'rgba(255, 215, 0, 0.8)'
        };
    }
}

window.TheSquatterSkill = TheSquatterSkill;
