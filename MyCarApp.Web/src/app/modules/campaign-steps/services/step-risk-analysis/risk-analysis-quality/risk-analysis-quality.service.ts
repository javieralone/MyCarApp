import { BaseService } from '@app/core/services/base/service-base';
import { Injectable, Injector } from '@angular/core';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { StepRiskAnalysisQuality, StepRiskAnalysisQualityUpdate } from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import { catchError, Observable, throwError } from 'rxjs';
import { AppConfig } from '@app/app.config';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { RiskAnalysisCategory } from '@app/modules/campaign-steps/models/step-risk-analysis/risk-tech-categories.model';

@Injectable({
    providedIn: 'root',
})
export class StepRiskAnalysisQualityService extends BaseService<
    StepRiskAnalysisQuality,
    StepRiskAnalysisQualityUpdate,
    StepRiskAnalysisQualityUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'StepRisksAnalysisQuality',
            path: '/StepRisksAnalysisQuality',
            labels: {
                none: 'StepRisksAnalysisQuality',
                singular: 'StepRisksAnalysisQuality',
                plural: 'StepRisksAnalysisQualities',
            },
        });
    }

    override getById(): Observable<StepRiskAnalysisQuality> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/StepRisksAnalysisQuality';
        return this.http.get<StepRiskAnalysisQuality>(url).pipe(
            catchError((error) => {
                this.notificationService.showError(
                    $localize`:@@messages.errorOnGet:${DEFAULT_TRANSLATION.messages.errorOnGet}`,
                );
                return throwError(
                    () =>
                        new Error(
                            `Error Code: ${error.status}\nMessage: ${error.message}`,
                        ),
                );
            }),
        );
    }

    getRiskAnalysisCategories(id?: string): Observable<RiskAnalysisCategory[]> {
        const subCategoryId = id ? '?riskCategoryId=' + id : '';
        const url = this.endpointUrl + '/RiskCategories' + subCategoryId;
        return this.http.get<RiskAnalysisCategory[]>(url).pipe(
            catchError((error) => {
                this.notificationService.showError(
                    $localize`:@@messages.errorOnGet:${DEFAULT_TRANSLATION.messages.errorOnGet}`,
                );
                return throwError(
                    () =>
                        new Error(
                            `Error Code: ${error.status}\nMessage: ${error.message}`,
                        ),
                );
            }),
        );
    }
}
