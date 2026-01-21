import { AppConfig } from '@app/app.config';
import { BaseService } from '@app/core/services/base/service-base';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { Injectable, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchResponse } from '@app/core/models/base/base-resource';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import {
    StepSubstep,
    StepSubstepUpdate,
} from '@modules/campaign-steps/models/step-substeps/step-substep.model';

@Injectable({
    providedIn: 'root',
})
export class StepSubstepService extends BaseService<
    StepSubstep,
    StepSubstepUpdate,
    StepSubstepUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'Substeps',
            path: '/Substeps',
            labels: {
                none: 'Substep',
                singular: 'Substep',
                plural: 'Substeps',
            },
        });
    }

    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<StepSubstep>> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/Substeps/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<StepSubstep>> =
            this.http.post<SearchResponse<StepSubstep>>(url, requestOptions);
        return observable;
    }
}
