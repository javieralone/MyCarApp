import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { StepRiskAnalysisComponent } from '@app/modules/campaign-steps/components/step-risk-analysis/step-risk-analysis/step-risk-analysis.component';
import { StepRiskAnalysisQualityService } from '@app/modules/campaign-steps/services/step-risk-analysis/risk-analysis-quality/risk-analysis-quality.service';
import { Subject, takeUntil } from 'rxjs';
import {
    StepRiskAnalysisQuality,
    StepRiskAnalysisQualityUpdate,
} from '@app/modules/campaign-steps/models/step-risk-analysis/step-risk-analysis.model';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { RiskImpact } from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-impact.enum';
import { RiskProbability } from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-probability.enum';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';

@Component({
    selector: 'rework-step-risk-analysis-quality',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MenuComponent,
        StepRiskAnalysisComponent,
    ],

    templateUrl: './step-risk-analysis-quality.component.html',
    styleUrl: './step-risk-analysis-quality.component.scss',
})
export class StepRiskAnalysisQualityComponent implements OnDestroy {
    @Input() step!: Step;
    defaultTranslation = DEFAULT_TRANSLATION;
    risk!: StepRiskAnalysisQuality;
    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }
    form: FormGroup = this.fb.group({
        riskCategory: [undefined],
        riskSubCategory: [
            {
                value: undefined,
                disabled: true,
            },
        ],
        riskTechDetails: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechImpactBE: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechProbabilityBE: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechRatingBE: [{ value: undefined, disabled: true }],
        riskTechPrevention: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechImpactAF: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechProbabilityAF: [
            {
                value: undefined,
                disabled: false,
            },
        ],
        riskTechRatingAF: [{ value: undefined, disabled: true }],
        riskTechRating: [
            {
                value: undefined,
                disabled: false,
            },
        ],
    });

    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private fb: FormBuilder,

        private stepRiskAnalysisQualityService: StepRiskAnalysisQualityService,
        private stepService: StepService,
    ) {
        this.stepService.currentStepId$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.getById();
            });
    }

    getById() {
        this.stepRiskAnalysisQualityService
            .getById()
            .pipe(takeUntil(this.destroy$))
            .subscribe((risk: StepRiskAnalysisQuality) => {
                this.risk = risk;
                if (this.risk?.category !== null) {
                    this.form.controls['riskSubCategory'].enable();
                }
                this.mapToForm();
            });
    }
    private mapToForm(): void {
        this.enableDisableRatingsControls(true);
        this.form.patchValue({
            riskCategory: this.risk.category ?? undefined,
            riskSubCategory: this.risk.subCategory ?? undefined,
            riskTechDetails: this.risk.details,
            riskTechImpactBE: this.mapImpactOption(this.risk.impactBE),
            riskTechProbabilityBE: this.mapProbabilityOption(
                this.risk.probabilityBE,
            ),
            riskTechRatingBE: this.risk.ratingBE,
            riskTechPrevention: this.risk.prevention,
            riskTechImpactAF: this.mapImpactOption(this.risk.impactAF),
            riskTechProbabilityAF: this.mapProbabilityOption(
                this.risk.probabilityAF,
            ),
            riskTechRatingAF: this.risk.ratingAF,
            riskTechRating: this.risk.rating,
        });

        this.enableDisableRatingsControls(false);

        if (this.step.isCampaignLocked) {
            this.lockForm();
        }
    }
    private mapFromForm(): StepRiskAnalysisQualityUpdate {
        this.enableDisableRatingsControls(true);

        const res = {
            stepId: this.stepService.currentStepId as string,
            categoryId: this.form.value.riskCategory?.id,
            subCategoryId: this.form.value.riskSubCategory?.id,
            details: this.form.value.riskTechDetails,
            impactBE: this.form.value.riskTechImpactBE?.label,
            probabilityBE: this.form.value.riskTechProbabilityBE?.value,
            ratingBE: this.form.value.riskTechRatingBE,
            prevention: this.form.value.riskTechPrevention,
            impactAF: this.form.value.riskTechImpactAF?.label,
            probabilityAF: this.form.value.riskTechProbabilityAF?.value,
            ratingAF: this.form.value.riskTechRatingAF,
            rating: this.form.value.riskTechRating,
        };
        this.enableDisableRatingsControls(false);
        return res;
    }
    save(): void {
        if (this.canSave) {
            const formData = this.mapFromForm();
            if (!this.risk?.id) {
                this.stepRiskAnalysisQualityService
                    .create(formData)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe((res: any) => {
                        this.risk.id = res.id;
                    });
                return;
            }

            this.stepRiskAnalysisQualityService
                .updateById(this.risk.id, formData)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {});
        }
    }
    mapImpactOption(
        value: string,
    ): { label: RiskImpact; value: string } | undefined {
        return value
            ? {
                  label: RiskImpact[value as keyof typeof RiskImpact],
                  value: value,
              }
            : undefined;
    }
    mapProbabilityOption(
        value: RiskProbability,
    ): { label: string; value: string } | undefined {
        return value
            ? {
                  label: RiskProbability[value as keyof typeof RiskProbability],
                  value: value,
              }
            : undefined;
    }
    enableDisableRatingsControls(enable: boolean): void {
        if (enable) {
            this.form.controls['riskTechRatingBE'].enable();
            this.form.controls['riskTechRatingAF'].enable();
            return;
        }
        this.form.controls['riskTechRatingBE'].disable();
        this.form.controls['riskTechRatingAF'].disable();
    }
    lockForm(): void {
        this.form.controls['riskCategory'].disable();
        this.form.controls['riskSubCategory'].disable();
        this.form.controls['riskTechDetails'].disable();
        this.form.controls['riskTechImpactBE'].disable();
        this.form.controls['riskTechProbabilityBE'].disable();
        this.form.controls['riskTechRatingBE'].disable();
        this.form.controls['riskTechPrevention'].disable();
        this.form.controls['riskTechImpactAF'].disable();
        this.form.controls['riskTechProbabilityAF'].disable();
        this.form.controls['riskTechRatingAF'].disable();
        this.form.controls['riskTechRating'].disable();
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
