export enum StepConnectionType {
    Bolt = 'Bolt',
    ConnectingNut = 'Connecting Nut',
    Connector = 'Connector',
    Nut = 'Nut',
    Screw = 'Screw',
    Seal = 'Seal',
    SealingRing = 'Sealing Ring',
    Splint = 'Splint',
}

export const stepConnectionTypeOptions: Array<{
    label: StepConnectionType;
    value: string;
}> = Object.entries(StepConnectionType).map(([key, value]) => ({
    label: value as StepConnectionType,
    value: key,
}));
