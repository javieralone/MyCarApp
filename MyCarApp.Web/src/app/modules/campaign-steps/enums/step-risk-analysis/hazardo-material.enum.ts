export enum HazardousMaterial {
    Explosive = 'Explosive',
    Flammable = 'Flammable',
    Oxidizing = 'Oxidizing',
    CompressedGas = 'Compressed Gas',
    Corrosive = 'Corrosive',
    Toxic = 'Toxic',
    Harmful = 'Harmful',
    HealthHazard = 'Health Hazard',
    EnvironmentalHazard = 'Environmental Hazard',
}

export const hazmatOptions: Array<{
    label: HazardousMaterial;
    value: string;
}> = Object.entries(HazardousMaterial).map(([key, value]) => ({
    label: value as HazardousMaterial,
    value: key,
}));
