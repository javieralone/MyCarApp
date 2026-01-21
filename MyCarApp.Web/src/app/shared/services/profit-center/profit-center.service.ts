import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import { ProfitCenter } from '@app/shared/models/profit-center/profit-center.model';
import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ProfitCenterService extends BaseService<
    ProfitCenter,
    ProfitCenter,
    ProfitCenter
> {
    constructor(injector: Injector) {
        super(injector, {
            name: 'ProfitCenter',
            path: '/ProfitCenters',
            labels: {
                none: 'ProfitCenter',
                singular: 'ProfitCenter',
                plural: 'ProfitCenters',
            },
        });
    }

    public getWorkplacesByProfitCenter(
        id: string,
        filter: string,
    ): Observable<Workplace[]> {
        const url =
            this.endpointUrl + '/' + id + '/workplaces?Filter=' + filter;
        const observable: Observable<Workplace[]> =
            this.http.get<Workplace[]>(url);
        return observable;
    }
}
