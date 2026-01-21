export enum StepConnectionUnit {
    Empty = '-',
    Torx = 'Torx',
    MmHex = 'mm Hex',
    InHex = 'In Hex',
    MmAllenKey = 'mm Allen Key',
}

export const stepConnectionUnitOptions: Array<{
    label: StepConnectionUnit;
    value: string;
}> = Object.entries(StepConnectionUnit).map(([key, value]) => ({
    label: value as StepConnectionUnit,
    value: key,
}));
