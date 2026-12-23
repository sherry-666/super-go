class ComingThroughSkill extends GiantStoneSkill {
    constructor() {
        super('coming_through', 'skillComingThrough', 'skillComingThroughDesc', SkillTier.TIER4);
    }

    animateLanding(cells, color, before) {
        playGiantLanding(cells, color, before);
    }

    animateBreak(cells, color) {
        playGiantBreak(cells, color);
    }

    getHighlightStyle() {
        return {
            borderColor: 'rgba(255, 100, 0, 1)',
            glowColor: 'rgba(255, 100, 0, 0.8)'
        };
    }
}

window.ComingThroughSkill = ComingThroughSkill;
