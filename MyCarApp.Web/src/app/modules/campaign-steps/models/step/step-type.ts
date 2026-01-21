import { BaseResource } from '@app/core/models/base/base-resource';

export interface StepType extends BaseResource {
    id: number;
    stepCategory: string;
    name: string;
}
