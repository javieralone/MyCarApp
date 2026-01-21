import { BaseResource } from '@app/core/models/base/base-resource';

export interface Project extends BaseResource {
    id: string;
    projectNumber: string;
    customerName: string;
    profitCenterName: string;
    workplaceName: string;
    projectTitle: string;
}
