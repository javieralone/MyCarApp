import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';
import { BaseResource } from '@app/core/models/base/base-resource';
import { ToolStatus } from '@app/modules/administration/enums/tool-status.enum';
import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { Tool } from '@app/modules/administration/models/tool/tool.model';

export interface Toolset extends BaseResource {
    id: number;
    profitCenterName: string;
    workplaceName: string;
    serialNumber: string;
    internalIdentifier: string;
    name: string;
    remarks: string;
    status: ToolStatus;
    profitCenter: ProfitCenter;
    workplace: Workplace;
    tools: Tool[];
}

export interface ToolsetUpdate {
    profitCenterId: string;
    workplaceId: string;
    serialNumber: string;
    internalIdentifier: string;
    name: string;
    remarks: string;
    status: ToolStatus;
    toolIds: number[];
}
