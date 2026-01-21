export enum RiskImpact {
    Negligable = 'Negligable',
    Minor = 'Minor',
    Medium = 'Medium',
    Strong = 'Strong',
}

export const riskImpactLabels: Record<string, number> = {
    [RiskImpact.Negligable]: 1,
    [RiskImpact.Minor]: 2,
    [RiskImpact.Medium]: 3,
    [RiskImpact.Strong]: 4,
};

export const riskImpactOptions: Array<{
    label: RiskImpact;
    value: string;
}> = Object.entries(RiskImpact).map(([key, value]) => ({
    label: value as RiskImpact,
    value: key,
}));
