import { BaseResource } from '@app/core/models/base/base-resource';

export interface Model extends BaseResource {
    id: string;
    name: string;
}

export interface ModelUpdate {
    name: string;
}
