import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { STEP_ROUTES, ALL_STEP_ROUTES } from '@configs/routes.config';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import { StepConnectionCollectionComponent } from '@app/modules/campaign-steps/components/step-connections/step-connection-collection/step-connection-collection.component';
import { StepGeneralInformationComponent } from '@app/modules/campaign-steps/components/steps/step-general-information/step-general-information.component';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { TabMenuComponent } from '@app/shared/components/tab-menu-editor/tab-menu-editor.component';
import { ApplicationIcons } from '@configs/icons.config';
import { StepSubstepCollectionComponent } from '@modules/campaign-steps/components/step-substeps/step-substep-collection/step-substep-collection.component';
import { StepNotesComponent } from '@modules/campaign-steps/components/step-notes/step-notes.component';
import { StepRiskAnalysisQualityComponent } from '@app/modules/campaign-steps/components/step-risk-analysis/step-risk-analysis-quality/step-risk-analysis-quality.component';
import { StepRiskAnalysisHSComponent } from '@app/modules/campaign-steps/components/step-risk-analysis/step-risk-analysis-health-and-safety/step-risk-analysis-health-and-safety.component';
import { StepToolCollectionComponent } from '@modules/campaign-steps/components/step-tools/step-tool-collection/step-tool-collection.component';
import { StepPartCollectionComponent } from '@modules/campaign-steps/components/step-parts/step-part-collection/step-part-collection.component';
import { StepMediaComponent } from '@modules/campaign-steps/components/step-media/step-media.component';

@Component({
    selector: 'rework-step-editor',
    standalone: true,
    imports: [
        CommonModule,
        ButtonModule,
        StepGeneralInformationComponent,
        TabMenuComponent,
        StepConnectionCollectionComponent,
        StepSubstepCollectionComponent,
        StepNotesComponent,
        StepRiskAnalysisQualityComponent,
        StepRiskAnalysisHSComponent,
        StepToolCollectionComponent,
        StepPartCollectionComponent,
        StepMediaComponent,
    ],
    templateUrl: './step-editor.component.html',
    styleUrl: './step-editor.component.scss',
})
export class StepEditorComponent implements OnDestroy, OnInit {
    campaignId!: string;
    stepId!: string;
    stepIds: string[] = [];

    defaultTranslation = DEFAULT_TRANSLATION;
    stepRoutes = STEP_ROUTES;
    isUpdated: boolean = false;
    currentRoute!: string;

    private destroy$: Subject<boolean> = new Subject<boolean>();
    step!: Step;

    constructor(
        public stepService: StepService,
        private route: ActivatedRoute,
        private router: Router,
    ) {}

    ngOnInit(): void {
        this.subscribeToRouteChange();
        this.handleRouteChange();
        this.currentRoute = this.getCurrentRoute();
    }

    private subscribeToRouteChange(): void {
        combineLatest([
            this.route.parent?.params || [],
            this.route.parent?.parent?.parent?.params || [],
        ])
            .pipe(takeUntil(this.destroy$))
            .subscribe(([stepParams, campaignParams]) => {
                this.stepId = stepParams['id'];
                this.campaignId = campaignParams['id'];
                this.handleRouteChange();
            });

        this.route.url.pipe(takeUntil(this.destroy$)).subscribe(() => {
            this.currentRoute = this.getCurrentRoute();
        });
    }

    private handleRouteChange(): void {
        if (this.stepId) {
            this.loadstep();
            this.loadstepIds();
        }
    }

    items: MenuItem[] = [
        {
            label: $localize`:@@step.generalInformation:${DEFAULT_TRANSLATION.step.generalInformation}`,
            icon: 'pi pi-info-circle',
            routerLink: STEP_ROUTES.generalInformation,
        },
        {
            label: $localize`:@@step.subSteps:${DEFAULT_TRANSLATION.step.subSteps}`,
            icon: 'pi pi-sitemap',
            routerLink: STEP_ROUTES.substeps,
        },
        {
            label: $localize`:@@step.connections:${DEFAULT_TRANSLATION.step.connections}`,
            icon: 'pi pi-share-alt',
            routerLink: STEP_ROUTES.connections,
        },
        {
            label: $localize`:@@step.tools:${DEFAULT_TRANSLATION.step.tools}`,
            icon: 'pi pi-wrench',
            routerLink: STEP_ROUTES.tools,
        },
        {
            label: $localize`:@@step.parts:${DEFAULT_TRANSLATION.step.parts}`,
            icon: 'pi pi-cog',
            routerLink: STEP_ROUTES.parts,
        },
        {
            label: $localize`:@@step.riskAnalysisHealthAndSafety:${DEFAULT_TRANSLATION.step.riskAnalysisHealthAndSafety}`,
            icon: 'pi pi-shield',
            routerLink: STEP_ROUTES.riskAnalysisHs,
        },
        {
            label: $localize`:@@step.riskAnalysisQuality:${DEFAULT_TRANSLATION.step.riskAnalysisQuality}`,
            icon: 'pi pi-check-circle',
            routerLink: STEP_ROUTES.riskAnalysisQuality,
        },
        {
            label: $localize`:@@step.media:${DEFAULT_TRANSLATION.step.media}`,
            icon: 'pi pi-image',
            routerLink: STEP_ROUTES.media,
        },
        {
            label: $localize`:@@step.notes:${DEFAULT_TRANSLATION.step.notes}`,
            icon: 'pi pi-file-edit',
            routerLink: STEP_ROUTES.notes,
        },
    ];

    navigationItems: MenuItem[] = [
        {
            type: MenuItemType.ROUNDED,
            text: true,
            label: '',
            tooltip: $localize`:@@actions.previous:${DEFAULT_TRANSLATION.actions.previous}`,
            icon: ApplicationIcons.LEFT,
            color: 'secondary',
            click: () => this.loadStep('previous'),
            disabled: () => this.isStepAtPosition('first'),
        },
        {
            type: MenuItemType.ROUNDED,
            text: true,
            label: '',
            tooltip: $localize`:@@actions.next:${DEFAULT_TRANSLATION.actions.next}`,
            icon: ApplicationIcons.RIGHT,
            color: 'secondary',
            click: () => this.loadStep('next'),
            disabled: () => this.isStepAtPosition('last'),
        },
    ];

    loadstep() {
        return this.stepService
            .getById(this.stepId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response: Step) => {
                this.step = response;
                this.stepService._currentStepId$.next(response.id);
            });
    }

    loadstepIds() {
        this.stepService.stepIds$
            .pipe(takeUntil(this.destroy$))
            .subscribe((ids) => {
                this.stepIds = ids;
            });
    }

    loadStep(direction: 'next' | 'previous'): void {
        const currentIndex = this.stepIds.indexOf(this.stepId);
        const newIndex =
            direction === 'next' ? currentIndex + 1 : currentIndex - 1;

        if (newIndex >= 0 && newIndex < this.stepIds.length) {
            const newStepId = this.stepIds[newIndex];
            this.router.navigate(
                ['../../../steps', newStepId, this.currentRoute],
                {
                    relativeTo: this.route,
                },
            );
        }
    }

    isStepAtPosition(position: 'first' | 'last'): boolean {
        const currentIndex = this.stepIds.indexOf(this.stepId);
        return position === 'first'
            ? currentIndex <= 0
            : currentIndex >= this.stepIds.length - 1;
    }

    private getCurrentRoute(): string {
        const urlSegments = this.router.url.split('/');
        const lastSegment = urlSegments[urlSegments.length - 1];

        return ALL_STEP_ROUTES.includes(lastSegment as any)
            ? lastSegment
            : STEP_ROUTES.generalInformation;
    }

    navigateToSection(routerLink: string): void {
        this.router.navigate(['../', routerLink], { relativeTo: this.route });
    }

    isCurrentRoute(routerLink: string): boolean {
        return this.currentRoute === routerLink;
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
