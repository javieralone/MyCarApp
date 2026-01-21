import { takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ControlContainer, ReactiveFormsModule } from '@angular/forms';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FormGroup } from '@angular/forms';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import {
    riskProbabilityLabels,
    riskProbabilityOptions,
} from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-probability.enum';
import {
    riskImpactLabels,
    riskImpactOptions,
} from '@app/modules/campaign-steps/enums/step-risk-analysis/risk-impact.enum';
import { StepRiskAnalysisQualityService } from '@app/modules/campaign-steps/services/step-risk-analysis/risk-analysis-quality/risk-analysis-quality.service';
import { RiskAnalysisCategory } from '@app/modules/campaign-steps/models/step-risk-analysis/risk-tech-categories.model';
import { Observable, of, Subject } from 'rxjs';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';

@Component({
    selector: 'rework-step-risk-analysis',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        TextInputComponent,
        SelectInputComponent,
        AutoCompleteInputComponent,
    ],

    templateUrl: './step-risk-analysis.component.html',
    styleUrl: './step-risk-analysis.component.scss',
})
export class StepRiskAnalysisComponent implements OnInit, OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    @Input() riskCategory: RiskAnalysisCategory | undefined;
    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }
    textInputTemplates = TextInputTemplates;

    riskCategorySuggestions$!: Observable<RiskAnalysisCategory[]>;
    riskSubCategorySuggestions$!: Observable<RiskAnalysisCategory[]>;

    impactOptions = riskImpactOptions;
    probabilityOptions = riskProbabilityOptions;
    get form(): FormGroup {
        return this.controlContainer.control as FormGroup;
    }
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private controlContainer: ControlContainer,
        private riskAnalysisService: StepRiskAnalysisQualityService,
    ) {}

    ngOnInit(): void {
        this.form.controls['riskTechImpactBE']?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.calculateRiskRatingBE();
            });
        this.form.controls['riskTechProbabilityBE']?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.calculateRiskRatingBE();
            });

        this.form.controls['riskTechImpactAF']?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.calculateRiskRatingAF();
            });
        this.form.controls['riskTechProbabilityAF']?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.calculateRiskRatingAF();
            });
    }

    getRiskAnalysisCategories(id?: string): Observable<RiskAnalysisCategory[]> {
        return this.riskAnalysisService.getRiskAnalysisCategories(id);
    }

    getCategories() {
        this.getRiskAnalysisCategories()
            .pipe(takeUntil(this.destroy$))
            .subscribe((res: RiskAnalysisCategory[]) => {
                this.riskCategorySuggestions$ = of(res);
            });
    }

    getSubCategories() {
        if (this.form.controls['riskCategory']?.value?.id)
            this.getRiskAnalysisCategories(
                this.form.controls['riskCategory']?.value?.id,
            )
                .pipe(takeUntil(this.destroy$))
                .subscribe((res: RiskAnalysisCategory[]) => {
                    this.riskSubCategorySuggestions$ = of(res);
                });
    }

    calculateRiskRatingBE(): void {
        const riskTechImpactBEValue =
            this.form.controls['riskTechImpactBE']?.value;
        const riskTechProbabilityBEValue =
            this.form.controls['riskTechProbabilityBE']?.value;

        if (riskTechImpactBEValue && riskTechProbabilityBEValue) {
            this.form.controls['riskTechRatingBE'].setValue(
                riskImpactLabels[riskTechImpactBEValue?.label] *
                    riskProbabilityLabels[riskTechProbabilityBEValue?.label],
            );
        } else {
            this.form.controls['riskTechRatingBE'].setValue(null);
        }
    }
    calculateRiskRatingAF(): void {
        const riskTechImpactAFValue =
            this.form.controls['riskTechImpactAF']?.value;
        const riskTechProbabilityAFValue =
            this.form.controls['riskTechProbabilityAF']?.value;

        if (riskTechImpactAFValue && riskTechProbabilityAFValue) {
            this.form.controls['riskTechRatingAF'].setValue(
                riskImpactLabels[riskTechImpactAFValue?.label] *
                    riskProbabilityLabels[riskTechProbabilityAFValue?.label],
            );
        } else {
            this.form.controls['riskTechRatingAF'].setValue(null);
        }
    }
    onSelectCategory() {
        const selectedCategory = this.form.controls['riskCategory'].value;

        if (this.riskCategory === null && selectedCategory) {
            this.form.controls['riskSubCategory'].enable();
            this.riskCategory = selectedCategory;

            return;
        }
        if (selectedCategory?.id !== this.riskCategory?.id) {
            this.form.controls['riskSubCategory'].reset();
            this.riskCategory = selectedCategory;
            return;
        }
        this.form.controls['riskSubCategory'].enable();
    }

    onUnselectCategory() {
        const selectedCategory = this.form.controls['riskCategory'].value;
        this.riskCategory = selectedCategory;
        this.form.controls['riskSubCategory'].disable();
        this.form.controls['riskSubCategory'].reset();
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
