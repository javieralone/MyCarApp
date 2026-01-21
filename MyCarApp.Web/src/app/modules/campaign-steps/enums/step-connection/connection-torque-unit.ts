export enum ConnectionTorqueUnit {
    Empty = '-',
    Nm = 'Nm',
    FtLbs = 'Ft/lbs',
    KgCm = 'Kg/cm',
}
export const connectionTorqueUnitOptions: Array<{
    label: ConnectionTorqueUnit;
    value: string;
}> = Object.entries(ConnectionTorqueUnit).map(([key, value]) => ({
    label: value as ConnectionTorqueUnit,
    value: key,
}));
