import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';
import { Workplace } from '@app/shared/models/workplace/workplace.model';

export interface ToolsetFilterValues {
    profitCenter?: ProfitCenter;
    workplace?: Workplace;
    name?: string;
    serialNumber?: string;
    status?: {label: string; value: number};
}


