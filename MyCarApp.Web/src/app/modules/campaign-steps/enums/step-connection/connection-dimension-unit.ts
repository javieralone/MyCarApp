export enum ConnectionDimensionUnit {
    Mm = 'mm',
    Cm = 'cm',
    Ft = 'Ft',
    In = 'In',
}
export const connectionDimensionUnitOptions: Array<{
    label: ConnectionDimensionUnit;
    value: string;
}> = Object.entries(ConnectionDimensionUnit).map(([key, value]) => ({
    label: value as ConnectionDimensionUnit,
    value: key,
}));
