import { BaseResource } from '@app/core/models/base/base-resource';

export interface StepPart extends BaseResource {
    id: string;
    order: number;
    stepId: string;
    name: string;
    number: string;
    comment: string;
    isReplacement: boolean;
    count: number;
}
export interface StepPartUpdate {
    stepId: string;
    name: string;
    number: string;
    comment: string;
    isReplacement: boolean;
    count: number;
}
