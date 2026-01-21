import { BaseResource } from '@app/core/models/base/base-resource';
import { StepToolType } from '@modules/campaign-steps/enums/step-tool/step-tool-type.enum';
import { StepToolUnit } from '@modules/campaign-steps/enums/step-tool/step-tool-unit.enum';

export interface StepTool extends BaseResource {
    id: string;
    stepId: string;
    order: number;
    tool: StepToolType;
    value?: number;
    unit?: StepToolUnit;
    customTool?: string;
}
export interface StepToolUpdate {
    stepId: string;
    tool: StepToolType;
    value?: number;
    unit?: StepToolUnit;
    customTool?: string;
}
