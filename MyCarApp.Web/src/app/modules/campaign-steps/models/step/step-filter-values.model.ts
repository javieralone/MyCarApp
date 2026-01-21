import { StaticDataItem } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';

export interface FormFilterValues {
    stepCategory?: StaticDataItem;
    status?: StaticDataItem;
}

export interface BackendFilterValues {
    stepCategory?: string;
    isActive?: boolean;
}
