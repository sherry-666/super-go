class DustStoneMediumSkill extends DustStoneAreaSkill {
    constructor() {
        super('dust_stone_medium', 'skillDustStoneMedium', 'skillDustStoneMediumDesc', SkillTier.TIER2, 2);
        this.endsTurn = true;
    }
}

window.DustStoneMediumSkill = DustStoneMediumSkill;
