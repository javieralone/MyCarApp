import { Paginator } from 'primeng/paginator';

export class PrimeNgTableHelper {
    rowsPerPageOptions = [10, 25, 50, 100, 250, 500];

    recordsCountPerPage = 10;

    totalRecords = 0;

    sortDirection = 'ASC';

    hidePaginator = false;

    getSkipCount(paginator: Paginator, event: any): number | undefined {
        if (!event) {
            return 1;
        }
        if (paginator && event.page) {
            return event.page + 1;
        }
        return 1;
    }
}
