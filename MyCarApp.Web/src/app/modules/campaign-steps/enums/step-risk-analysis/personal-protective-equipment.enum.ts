export enum PersonalProtectiveEquipment {
    SafetyVest = 'Safety Vest',
    SafetyGloves = 'Safety Gloves',
    SafetyBoots = 'Safety Boots',
    SafetyBootsESD = 'Safety Boots ESD',
    SafetyGlasses = 'Safety Glasses',
    EarProtection = 'Ear Protection',
    DustRespirator = 'Dust Respirator',
    Helmet = 'Helmet',
    HelmetEarProtection = 'Helmet And Ear Protection',
    WorkCoat = 'Work Coat',
    PaintSuit = 'Paint Suit',
    SpecialSafetyInstructions = 'Special Safety Instructions',
}
export const personalProtectiveEquipmentOptions: Array<{
    label: PersonalProtectiveEquipment;
    value: string;
}> = Object.entries(PersonalProtectiveEquipment).map(([key, value]) => ({
    label: value as PersonalProtectiveEquipment,
    value: key,
}));
