import { BaseService } from '@app/core/services/base/service-base';
import { Injectable, Injector } from '@angular/core';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import {
    StepRiskAnalysisHealthAndSafety,
    StepRiskAnalysisHealthAndSafetyUpdate,
} from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import { AppConfig } from '@app/app.config';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class StepRiskAnalysisHealthAndSafetyService extends BaseService<
    StepRiskAnalysisHealthAndSafety,
    StepRiskAnalysisHealthAndSafetyUpdate,
    StepRiskAnalysisHealthAndSafetyUpdate
> {
    constructor(
        injector: Injector,
        private stepService: StepService,
    ) {
        super(injector, {
            name: 'StepRiskAnalysisHealthAndSafety',
            path: '/StepRiskAnalysisHealthAndSafety',
            labels: {
                none: 'StepRiskAnalysisHealthAndSafety',
                singular: 'StepRiskAnalysisHealthAndSafety',
                plural: 'StepRiskAnalysisHealthAndSafety',
            },
        });
    }

    override getById(): Observable<StepRiskAnalysisHealthAndSafety> {
        const url =
            AppConfig.apiUrl +
            '/Steps/' +
            this.stepService.currentStepId +
            '/StepRiskAnalysisHealthAndSafety';
        return this.http.get<StepRiskAnalysisHealthAndSafety>(url).pipe(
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
