import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { TagSeverity } from '@app/shared/models/tag-severity/tag-severity';

export enum StepCategory {
    Inspection = 'Inspection',
    Quality = 'Quality',
}

export enum StepStatus {
    Active = 'Active',
    Inactive = 'Inactive',
}

export const stepCategoryTagValues: Record<string, string> = {
    [StepCategory.Inspection]: $localize`:@@step.inspection:${DEFAULT_TRANSLATION.step.inspection}`,
    [StepCategory.Quality]: $localize`:@@step.quality:${DEFAULT_TRANSLATION.step.quality}`,
};

export const stepStatusTagValues: Record<string, string> = {
    [StepStatus.Active]: $localize`:@@step.inspection:${DEFAULT_TRANSLATION.step.inspection}`,
    [StepStatus.Inactive]: $localize`:@@step.quality:${DEFAULT_TRANSLATION.step.quality}`,
};

export const stepCategoryTags: Record<string, TagSeverity> = {
    [StepCategory.Inspection]: 'secondary',
    [StepCategory.Quality]: 'danger',
};

export const stepStatusTags: Record<string, TagSeverity> = {
    [StepStatus.Active]: 'secondary',
    [StepStatus.Inactive]: 'danger',
};

export const stepCategoryOptions: Array<ISelectItem> = [
    {
        label: StepCategory.Inspection,
        value: StepCategory.Inspection,
    },
    {
        label: StepCategory.Quality,
        value: StepCategory.Quality,
    },
];

export const stepStatusOptions: Array<ISelectItem> = [
    {
        label: StepStatus.Active,
        value: true,
    },
    {
        label: StepStatus.Inactive,
        value: false,
    },
];
