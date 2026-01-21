import { BaseResource } from '@app/core/models/base/base-resource';

export interface Customer extends BaseResource {
    name: string;
    id: string;
    sapNumber?: string;
    vatNumber?: string;
    countryName?: string;
    address?: string;
    city?: string;
    zipCode?: string;
    customerNotKnown: boolean;
}
