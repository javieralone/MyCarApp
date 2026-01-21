import { Customer } from '@app/shared/models/customer/customer.model';
import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';
import { Workplace } from '@app/shared/models/workplace/workplace.model';

export interface FilterValues {
    profitCenter?: ProfitCenter;
    workplace?: Workplace;
    customer?: Customer;
    projectTitle?: string;
    projectNumber?: string;
}
