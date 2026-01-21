import { BaseResource } from '@app/core/models/base/base-resource';

export interface Brand extends BaseResource {
    id: string;
    name: string;
    models?: string[];
}

export interface BrandUpdate {
    name: string;
    models?: string[];
}
