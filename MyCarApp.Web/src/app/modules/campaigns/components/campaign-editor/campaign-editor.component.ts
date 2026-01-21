import { ActivatedRoute, Params, Router, RouterOutlet } from '@angular/router';
import { CampaignFilesComponent } from '@modules/campaigns/components/campaign-files/campaign-files.component';
import { CampaignGeneralInformationComponent } from '@modules/campaigns/components/campaign-general-information/campaign-general-information.component';
import { CampaignStepsComponent } from '@app/modules/campaigns/components/campaign-steps/campaign-steps.component';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { CAMPAIGN_ROUTES, ALL_CAMPAIGN_ROUTES } from '@configs/routes.config';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { PrimeIcons } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { TabViewComponent } from '@app/shared/components/tab-view/tab-view.component';
import { CampaignStepsSummaryComponent } from '@modules/campaigns/components/campaign-steps-summary/campaign-steps-summary.component';
import { Campaign } from '@app/modules/campaigns/models/campaign.model';
import { CampaignType } from '@app/modules/campaigns/enums/compaign-type.enum';

@Component({
    selector: 'rework-campaign-editor',
    standalone: true,
    imports: [
        CommonModule,
        TabViewComponent,
        RouterOutlet,
        CampaignFilesComponent,
        CampaignGeneralInformationComponent,
        CampaignStepsComponent,
        CampaignStepsSummaryComponent,
    ],
    templateUrl: './campaign-editor.component.html',
    styleUrl: './campaign-editor.component.scss',
})
export class CampaignEditorComponent implements OnDestroy, OnInit {
    campaignId!: string;
    campaign!: Campaign;
    private destroy$: Subject<boolean> = new Subject<boolean>();
    defaultTranslation = DEFAULT_TRANSLATION;
    campaignType = CampaignType;
    campaignRoutes = CAMPAIGN_ROUTES;
    currentRoute!: string;
    items: MenuItem[] = [
        {
            label: $localize`:@@campaign.generalInformation:${DEFAULT_TRANSLATION.campaign.generalInformation}`,
            icon: PrimeIcons.INFO_CIRCLE,
            routerLink: CAMPAIGN_ROUTES.generalInformation,
        },
        {
            label: $localize`:@@campaign.files:${DEFAULT_TRANSLATION.campaign.files}`,
            icon: PrimeIcons.FILE,
            routerLink: CAMPAIGN_ROUTES.files,
        },
        {
            label: $localize`:@@campaign.steps:${DEFAULT_TRANSLATION.campaign.steps}`,
            icon: PrimeIcons.CHECK_SQUARE,
            routerLink: CAMPAIGN_ROUTES.steps,
        },
        {
            label: $localize`:@@campaign.stepsSummary:${DEFAULT_TRANSLATION.campaign.stepsSummary}`,
            icon: PrimeIcons.FOLDER_OPEN,
            routerLink: CAMPAIGN_ROUTES.stepsSummary,
        },
    ];
    itemsFiltered!: MenuItem[];
    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private campaignService: CampaignService,
        private cd: ChangeDetectorRef,
    ) {
        this.route.params
            .pipe(takeUntil(this.destroy$))
            .subscribe((params: Params) => {
                this.campaignId = params['id'];
                if (this.campaignId) {
                    this.campaignService.setCurrentCampaignId(this.campaignId);
                    this.getCampaign();
                }
            });

        this.route.url.pipe(takeUntil(this.destroy$)).subscribe(() => {
            this.currentRoute = this.getCurrentRoute();
        });
    }

    ngOnInit(): void {
        this.currentRoute = this.getCurrentRoute();
    }

    getCampaign() {
        this.campaignService.getById(this.campaignId).subscribe((campaign) => {
            this.campaign = campaign;
            if (campaign.type === this.campaignType.Individual) {
                this.itemsFiltered = this.items.filter(
                    (item) =>
                        item.routerLink !== CAMPAIGN_ROUTES.steps &&
                        item.routerLink !== CAMPAIGN_ROUTES.stepsSummary,
                );
            } else {
                this.itemsFiltered = this.items;
            }
            this.cd.markForCheck();
        });
    }

    private getCurrentRoute(): string {
        const urlSegments = this.router.url.split('/');
        const lastSegment = urlSegments[urlSegments.length - 1];

        if (lastSegment && !ALL_CAMPAIGN_ROUTES.includes(lastSegment as any)) {
            const secondToLast = urlSegments[urlSegments.length - 2];
            if (ALL_CAMPAIGN_ROUTES.includes(secondToLast as any)) {
                return secondToLast;
            }
        }

        return lastSegment || CAMPAIGN_ROUTES.generalInformation;
    }

    navigateToSection(routerLink: string): void {
        this.router.navigate(['../', routerLink], { relativeTo: this.route });
    }

    isCurrentRoute(routerLink: string): boolean {
        return this.currentRoute === routerLink;
    }

    renderCurrentSection(): boolean {
        return ALL_CAMPAIGN_ROUTES.includes(this.currentRoute as any);
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
