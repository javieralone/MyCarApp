export enum RiskProbability {
    VeryRarely = 'Very Rarely',
    Rarely = 'Rarely',
    Occasionally = 'Occasionally',
    Often = 'Often',
}
export const riskProbabilityLabels: Record<string, number> = {
    [RiskProbability.VeryRarely]: 1,
    [RiskProbability.Rarely]: 2,
    [RiskProbability.Occasionally]: 3,
    [RiskProbability.Often]: 4,
};

export const riskProbabilityOptions: Array<{
    label: RiskProbability;
    value: string;
}> = Object.entries(RiskProbability).map(([key, value]) => ({
    label: value as RiskProbability,
    value: key,
}));
