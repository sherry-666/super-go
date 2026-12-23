class DustStoneGiantSkill extends DustStoneAreaSkill {
    constructor() {
        super('dust_stone_giant', 'skillDustStoneGiant', 'skillDustStoneGiantDesc', SkillTier.TIER4, 4);
        this.endsTurn = true;
    }
}

window.DustStoneGiantSkill = DustStoneGiantSkill;
