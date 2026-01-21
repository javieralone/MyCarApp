import { TableFilters } from '@app/shared/components/table/models/table';
import { SortMeta } from 'primeng/api';

export class FilteredCollection {
    pageNumber?: number;
    recordsPerPage?: number;
    // TODO: replace type T with TableFilters.
    filter?: TableFilters;
    sortMeta?: SortMeta | SortMeta[];
}
