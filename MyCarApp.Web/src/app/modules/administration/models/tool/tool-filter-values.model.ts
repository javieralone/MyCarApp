import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';
import { Workplace } from '@app/shared/models/workplace/workplace.model';

export interface FilterValues {
    profitCenter?: ProfitCenter;
    workplace?: Workplace;
    name?: {label: string; value: number};
    serialNumber?: string;
    status?: {label: string; value: number};
    profitCenterName?: string;
    workplaceName?: string;
}
