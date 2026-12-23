class DustStoneLargeSkill extends DustStoneAreaSkill {
    constructor() {
        super('dust_stone_large', 'skillDustStoneLarge', 'skillDustStoneLargeDesc', SkillTier.TIER3, 3);
        this.endsTurn = true;
    }
}

window.DustStoneLargeSkill = DustStoneLargeSkill;
