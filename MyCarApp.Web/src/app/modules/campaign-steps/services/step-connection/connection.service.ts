import { AppConfig } from '@app/app.config';
import { BaseService } from '@app/core/services/base/service-base';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { Injectable, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchResponse } from '@app/core/models/base/base-resource';
import {
    StepConnection,
    StepConnectionCollection,
    StepConnectionUpdate,
} from '@app/modules/campaign-steps/models/step-connection/step-connection.model';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';

@Injectable({
    providedIn: 'root',
})
export class StepConnectionService extends BaseService<
    StepConnection,
    StepConnectionUpdate,
    StepConnectionUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'StepConnections',
            path: '/StepConnections',
            labels: {
                none: 'StepConnection',
                singular: 'StepConnection',
                plural: 'StepConnections',
            },
        });
    }

    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<any>> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/StepConnections/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<StepConnectionCollection>> =
            this.http.post<SearchResponse<StepConnectionCollection>>(
                url,
                requestOptions,
            );
        return observable;
    }
}
