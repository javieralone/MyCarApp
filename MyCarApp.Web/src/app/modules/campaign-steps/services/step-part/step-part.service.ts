import { AppConfig } from '@app/app.config';
import { BaseService } from '@app/core/services/base/service-base';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { Injectable, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchResponse } from '@app/core/models/base/base-resource';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import {
    StepPart,
    StepPartUpdate,
} from '@modules/campaign-steps/models/step-part/step-part.model';

@Injectable({
    providedIn: 'root',
})
export class StepPartService extends BaseService<
    StepPart,
    StepPartUpdate,
    StepPartUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'StepParts',
            path: '/StepParts',
            labels: {
                none: 'StepPart',
                singular: 'StepPart',
                plural: 'StepParts',
            },
        });
    }

    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<StepPart>> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/StepParts/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<StepPart>> = this.http.post<
            SearchResponse<StepPart>
        >(url, requestOptions);
        return observable;
    }
}
