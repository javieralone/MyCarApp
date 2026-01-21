import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

export enum StepToolUnit {
    FtLb = 'ft-lbs',
    In = 'In',
    InAllenKey = 'In Allen Key',
    InHex = 'In Hex',
    InLb = 'in-lbs',
    Lux = 'Lux',
    Mm = 'mm',
    MmAllenKey = 'mm Allen Key',
    MmHex = 'mm Hex',
    Nm = 'Nm',
    Ohms = 'Ohms',
    Torx = 'Torx',
}

export const stepToolUnitOptions: Array<{
    label: string;
    value: StepToolUnit;
}> = Object.entries(StepToolUnit).map(([key, value]) => ({
    label: value,
    value: key as StepToolUnit,
}));

export const stepToolUnitTaggedValues: Record<string, string> = {
    FtLb: $localize`:@@stepTools.FtLb:${DEFAULT_TRANSLATION.stepTool.FtLb}`,
    In: $localize`:@@stepTools.In:${DEFAULT_TRANSLATION.stepTool.In}`,
    InAllenKey: $localize`:@@stepTools.InAllenKey:${DEFAULT_TRANSLATION.stepTool.InAllenKey}`,
    InHex: $localize`:@@stepTools.InHex:${DEFAULT_TRANSLATION.stepTool.InHex}`,
    InLb: $localize`:@@stepTools.InLb:${DEFAULT_TRANSLATION.stepTool.InLb}`,
    Lux: $localize`:@@stepTools.Lux:${DEFAULT_TRANSLATION.stepTool.Lux}`,
    Mm: $localize`:@@stepTools.Mm:${DEFAULT_TRANSLATION.stepTool.Mm}`,
    MmAllenKey: $localize`:@@stepTools.MmAllenKey:${DEFAULT_TRANSLATION.stepTool.MmAllenKey}`,
    MmHex: $localize`:@@stepTools.MmHex:${DEFAULT_TRANSLATION.stepTool.MmHex}`,
    Nm: $localize`:@@stepTools.Nm:${DEFAULT_TRANSLATION.stepTool.Nm}`,
    Ohms: $localize`:@@stepTools.Ohms:${DEFAULT_TRANSLATION.stepTool.Ohms}`,
    Torx: $localize`:@@stepTools.Torx:${DEFAULT_TRANSLATION.stepTool.Torx}`,
};
