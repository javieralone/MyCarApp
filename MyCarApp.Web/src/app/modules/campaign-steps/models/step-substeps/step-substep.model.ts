import { BaseResource } from '@app/core/models/base/base-resource';

export interface StepSubstep extends BaseResource {
    id: string;
    description: string;
    order: number;
}
export interface StepSubstepUpdate {
    title: string;
    stepId: string;
}
