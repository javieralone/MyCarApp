import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { BaseResource } from '@app/core/models/base/base-resource';
import { ToolStatus } from '@app/modules/administration/enums/tool-status.enum';
import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';

export interface Tool extends BaseResource {
    id: number;
    toolId?: number;
    profitCenterName: string;
    workplaceName: string;
    serialNumber: string;
    internalIdentifier: string;
    name: string;
    customTool: string;
    remarks: string;
    status: ToolStatus;
    toolSetId: number;
    profitCenter: ProfitCenter;
    workplace: Workplace;
}
export interface ToolUpdate {
    profitCenterId: string;
    workplaceId: string;
    serialNumber: string;
    internalIdentifier: string;
    name: string;
    customTool: string;
    remarks: string;
    status: ToolStatus;
    toolSetId: number;
}

export interface ToolListRequest {
    profitCenterId: string;
    workplaceId?: string;
    filter?: string;
    toolsetId?: number;
}
