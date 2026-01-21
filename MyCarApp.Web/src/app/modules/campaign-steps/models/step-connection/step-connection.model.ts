import { BaseResource } from '@app/core/models/base/base-resource';
import { StepConnectionType } from '@app/modules/campaign-steps/enums/step-connection/connection-type.enum';
import { StepConnectionUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-unit.enum';
import { ConnectionTorqueUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-torque-unit';
import { ConnectionDimensionUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-dimension-unit';

export interface StepConnection extends BaseResource {
    id: string;
    stepId: string;
    order: number;
    number: number;
    element: string;
    isReplacement: boolean;
    count: number;
    type: StepConnectionType;
    value: number;
    unit: StepConnectionUnit;
    connectionTorque: ConnectionTorque;
    connectionDimension: ConnectionDimension;
}
export interface StepConnectionCollection extends BaseResource {
    id: string;
    element: string;
    number: number;
    isReplacement: boolean;
    tool: string;
    torque: string;
    dimension: string;
}

export interface StepConnectionUpdate {
    stepId: string;
    element: string;
    isReplacement?: boolean;
    count: number;
    type: StepConnectionType;
    value?: number;
    unit?: StepConnectionUnit;
    connectionTorque?: ConnectionTorque;
    connectionDimension?: ConnectionDimension;
}

export interface ConnectionTorque {
    torqueValue: number;
    torqueUnit: ConnectionTorqueUnit;
    torqueAngle: number;
}

export interface ConnectionDimension {
    dimensionValue: string;
    dimensionMultiplier: number;
    dimensionUnit: ConnectionDimensionUnit;
}
