export enum StepToolType {
    Wrench = 'Wrench',
    PipeWrench = 'Pipe Wrench',
    ScrewdriverPhilips = 'Screwdriver Philips',
    ScrewdriverSlotted = 'Screwdriver Slotted',
    FinesseTool = 'Finesse Tool',
    HammerRubber = 'Hammer Rubber',
    HammerMetal = 'Hammer Metal',
    Chisel = 'Chisel',
    Pliers = 'Pliers',
    Other = 'Other',
    Special = 'Special',
    ImpactGunLarge = 'Impact Gun Large',
    ImpactGunMedium = 'Impact Gun Medium',
    ImpactGunSmall = 'Impact Gun Small',
    TorqueWrench = 'Torque Wrench',
    RatchetQuarterIn = 'Ratchet Quarter In',
    RatchetHalfIn = 'Ratchet Half In',
    ExtensionQuarterIn = 'Extension Quarter In',
    ExtensionThreeEighthIn = 'Extension Three Eighth In',
    ExtensionHalfIn = 'Extension Half In',
    SocketQuarterIn = 'Socket Quarter In',
    SocketThreeEighthIn = 'Socket Three Eighth In',
    SocketHalfIn = 'Socket Half In',
    SocketLugHalfIn = 'Socket Lug Half In',
    DripPanEngineOil = 'Drip Pan Engine Oil',
    DripPanCoolantFluid = 'Drip Pan Coolant Fluid',
    DripPanBrakeFluid = 'Drip Pan Brake Fluid',
    PigMats = 'Pig Mats',
    PaperTowels = 'Paper Towels',
    CleaningRags = 'Cleaning Rags',
}

export const stepToolTypeOptions: Array<{
    label: string;
    value: StepToolType;
}> = Object.entries(StepToolType).map(([key, value]) => ({
    label: value,
    value: key as StepToolType,
}));
