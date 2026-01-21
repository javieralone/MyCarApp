import { BaseResource } from '@app/core/models/base/base-resource';

export interface ProfitCenter extends BaseResource {
    id: string;
    salesOrganization: string;
    name: string;
    eAppsId?: number;
}
