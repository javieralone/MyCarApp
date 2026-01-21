import { AppConfig } from '@app/app.config';
import { BaseService } from '@app/core/services/base/service-base';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { Injectable, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchResponse } from '@app/core/models/base/base-resource';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { StepTool, StepToolUpdate } from '@modules/campaign-steps/models/step-tool/step-tool.model';

@Injectable({
    providedIn: 'root',
})
export class StepToolService extends BaseService<
    StepTool,
    StepToolUpdate,
    StepToolUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'StepTools',
            path: '/StepTools',
            labels: {
                none: 'StepTool',
                singular: 'StepTool',
                plural: 'StepTools',
            },
        });
    }

    override getFilteredCollection(
        filter: FilteredCollection,
    ): Observable<SearchResponse<StepTool>> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/StepTools/Search';
        const requestOptions = this.tableRequestOptions(filter);
        const observable: Observable<SearchResponse<StepTool>> =
            this.http.post<SearchResponse<StepTool>>(url, requestOptions);
        return observable;
    }
}
