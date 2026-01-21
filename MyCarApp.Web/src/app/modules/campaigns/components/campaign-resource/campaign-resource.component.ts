import { CommonModule } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    OnDestroy,
    Output,
} from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DropdownModule } from 'primeng/dropdown';
import {
    Campaign,
    CampaignUpdate,
} from '@app/modules/campaigns/models/campaign.model';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { campaignTypeOptions } from '@app/modules/campaigns/enums/compaign-type.enum';
import { TagModule } from 'primeng/tag';
import { Project } from '@app/modules/projects/models/project.model';
import {
    CampaignStatus,
    campaignStatusTags,
    campaignStatusTagValues,
} from 'app/modules/campaigns/enums/campaign-status.enum';
import { CheckboxModule } from 'primeng/checkbox';
import { CampaignResourceVinCodeComponent } from '@app/modules/campaigns/components/campaign-resource-vin-code/campaign-resource-vin-code.component';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { MenuModule } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import { PrimeIcons, MenuItem as PrimeNgMenu } from 'primeng/api';
import { Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
    selector: 'rework-campaign-resource',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DropdownModule,
        TextInputComponent,
        MenuComponent,
        SelectInputComponent,
        TagModule,
        CheckboxModule,
        CampaignResourceVinCodeComponent,
        ButtonModule,
        MenuModule,
        ToastModule,
    ],
    templateUrl: './campaign-resource.component.html',
    styleUrl: './campaign-resource.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignResourceComponent implements OnDestroy {
    @Output() campaignSaved: EventEmitter<void> = new EventEmitter<void>();
    currentProject: Project | undefined;
    campaign: Campaign | undefined = undefined;
    campaignId!: string;
    newVersionCampaignId!: string;
    @Input() set resourceId(id: string | undefined) {
        if (id) {
            this.campaignId = id;
            this.loadCampaign();
        }
    }
    form!: FormGroup;
    get f(): FormGroup['controls'] {
        return this.form.controls;
    }
    get canReopen(): boolean {
        return this.campaign?.status === CampaignStatus.Rejected;
    }
    get canReject(): boolean {
        return (
            !this.campaign?.isLocked &&
            (this.campaign?.status === CampaignStatus.Confirmed ||
                this.campaign?.status === CampaignStatus.InRevision)
        );
    }
    get canActivate(): boolean {
        return (
            (this.campaign &&
                this.campaign?.isLocked &&
                (this.campaign?.status === CampaignStatus.Confirmed ||
                    this.campaign?.status === CampaignStatus.InRevision)) ??
            false
        );
    }
    get canLockUnlock(): boolean {
        return (
            this.campaign?.status === CampaignStatus.Confirmed ||
            this.campaign?.status === CampaignStatus.InRevision
        );
    }
    get canClose(): boolean {
        return this.campaign?.status === CampaignStatus.Active;
    }
    get canCreateRevision(): boolean {
        return this.campaign?.status === CampaignStatus.Active;
    }
    get isStatusClosed(): boolean {
        return this.campaign?.status === CampaignStatus.Closed;
    }
    defaultTranslation = DEFAULT_TRANSLATION;
    textInputTemplates: typeof TextInputTemplates = TextInputTemplates;
    campaignTypeOptions: Array<ISelectItem> = campaignTypeOptions;
    campaignStatusTagValues = campaignStatusTagValues;
    campaignStatusTags = campaignStatusTags;
    items: PrimeNgMenu[] = [
        {
            icon: PrimeIcons.TIMES,
            label: $localize`:@@actions.reject: ${DEFAULT_TRANSLATION.campaign.stateActionsReject}`,
            tooltip: '',
            command: () => this.rejectConfirm(),
            visible: true,
        },
        {
            icon: PrimeIcons.REFRESH,
            label: $localize`:@@actions.reopen: ${DEFAULT_TRANSLATION.campaign.stateActionsReopen}`,
            tooltip: '',
            command: () => this.reopenConfirm(),
            visible: true,
        },
        {
            icon: PrimeIcons.CHECK_CIRCLE,
            label: $localize`:@@actions.activate: ${DEFAULT_TRANSLATION.actions.activate}`,
            tooltip: '',
            command: () => this.activateConfirm(),
            visible: true,
        },
        {
            icon: PrimeIcons.TIMES,
            label: $localize`:@@actions.close: ${DEFAULT_TRANSLATION.actions.close}`,
            tooltip: '',
            command: () => this.closeConfirm(),
            visible: true,
        },
        {
            icon: PrimeIcons.FILE_EDIT,
            label: $localize`:@@actions.createRevision: ${DEFAULT_TRANSLATION.actions.createRevision}`,
            tooltip: '',
            command: () => this.createRevisionConfirm(),
            visible: true,
        },
    ];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.form.valid,
            visible: () => !this.campaign?.isLocked,
        },
    ];
    actionsItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.LOCK,
            click: () => this.lockCampaign(),
            visible: () => !this.campaign?.isLocked && this.canLockUnlock,
            color: 'primary',
        },
        {
            ...MENU_ITEM_TEMPLATES.UNLOCK,
            click: () => this.unlockCampaign(),
            visible: () =>
                (this.canLockUnlock && this.campaign?.isLocked) ?? false,
            color: 'danger',
        },
    ];
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private fb: FormBuilder,
        private projectService: ProjectService,
        private campaignService: CampaignService,
        private confirmService: ConfirmService,
        private crd: ChangeDetectorRef,
        private messageService: MessageService,
        private router: Router,
    ) {
        this.currentProject = this.projectService.project;
        if (!this.campaign) this.mapToForm();
    }
    navigateToNewCampaignVersionCreated(): void {
        this.router.navigate([
            `/projects/${this.projectService.currentProjectId}/campaigns/`,
            this.newVersionCampaignId,
        ]);
        this.messageService.clear();
    }
    private mapToForm() {
        this.form = this.fb.group({
            profitCenter: [
                {
                    value: this.campaign
                        ? this.campaign.profitCenterName
                        : this.currentProject?.profitCenterName,
                    disabled: true,
                },
            ],
            workplace: [
                {
                    value: this.campaign
                        ? this.campaign.workplaceName
                        : this.currentProject?.workplaceName,
                    disabled: true,
                },
            ],
            customer: [
                {
                    value: this.campaign
                        ? this.campaign.customerName
                        : this.currentProject?.customerName,
                    disabled: true,
                },
            ],
            projectNumber: [
                {
                    value: this.campaign
                        ? this.campaign.projectNumber
                        : this.currentProject?.projectNumber,
                    disabled: true,
                },
            ],
            projectTitle: [
                {
                    value: this.campaign
                        ? this.campaign.projectTitle
                        : this.currentProject?.projectTitle,
                    disabled: true,
                },
            ],

            numberCustomer: [
                {
                    value: this.campaign
                        ? this.campaign.customerName
                        : this.currentProject?.customerName,
                    disabled: this.campaign?.isLocked ? true : false,
                },
            ],
            title: [
                {
                    value: this.campaign ? this.campaign.title : undefined,
                    disabled: this.campaign?.isLocked ? true : false,
                },
                Validators.required,
            ],
            type: [
                {
                    value: this.campaign
                        ? {
                              label: this.campaign.type,
                              value: this.campaign.type,
                          }
                        : undefined,
                    disabled: this.campaign?.isLocked ? true : false,
                },
                Validators.required,
            ],
            status: [
                {
                    value: this.campaign
                        ? this.campaign.status
                        : CampaignStatus.Confirmed,
                    disabled: true,
                },
            ],
            remarks: [
                {
                    value: this.campaign ? this.campaign.remarks : undefined,
                    disabled: this.campaign?.isLocked ? true : false,
                },
            ],
            vinShorting: [
                {
                    value: this.campaign?.vinShorting
                        ? this.campaign.vinShorting
                        : {},
                    disabled: this.campaign?.isLocked ? true : false,
                },
            ],
        });
    }

    private resetForm() {
        this.f['numberCustomer'].reset();
        this.f['title'].reset();
        this.f['type'].reset();
        this.f['remarks'].reset();
        this.f['vinShorting'].reset();
    }

    private loadCampaign() {
        this.campaignService
            .getById(this.campaignId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                this.campaign = response;

                this.adjustMenuItems();
                this.mapToForm();
                this.adjustControls();
                this.crd.markForCheck();
            });
    }

    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const campaignResource: CampaignUpdate = {
                projectId: (!this.campaign
                    ? this.currentProject?.id
                    : this.campaign?.projectId) as string,
                numberCustomer: formData.numberCustomer,
                title: formData.title,
                type: formData.type.value,
                remarks: formData.remarks,
                vinShorting: formData.vinShorting,
            };

            if (!this.campaign) {
                this.campaignService
                    .create(campaignResource)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.resetForm();
                        this.campaignSaved.emit();
                    });
                return;
            }

            this.campaignService
                .updateById(this.campaignId, campaignResource)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.campaignSaved.emit();
                });
        }
    }

    private reopenConfirm(): void {
        this.confirmService.confirm({
            icon: 'warning',
            acceptColor: 'warn',
            message: $localize`:@@messages.actionConfirm:${DEFAULT_TRANSLATION.messages.actionConfirm}`,
            acceptClick: () =>
                this.campaignService
                    .reopenCampaign(this.campaignId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.f['status'].setValue(CampaignStatus.Confirmed);
                        if (this.campaign) {
                            this.campaign.status = CampaignStatus.Confirmed;
                            this.adjustMenuItems();
                            this.crd.markForCheck();
                        }
                    }),
            rejectClick: () => this.confirmService.close(),
        });
    }

    private rejectConfirm(): void {
        this.confirmService.confirm({
            icon: 'warning',
            acceptColor: 'warn',
            message: $localize`:@@messages.actionConfirm:${DEFAULT_TRANSLATION.messages.actionConfirm}`,
            acceptClick: () =>
                this.campaignService
                    .rejectCampaign(this.campaignId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.f['status'].setValue(CampaignStatus.Rejected);
                        if (this.campaign) {
                            this.campaign.status = CampaignStatus.Rejected;
                            this.adjustMenuItems();
                            this.crd.markForCheck();
                        }
                    }),
            rejectClick: () => this.confirmService.close(),
        });
    }
    private activateConfirm(): void {
        this.confirmService.confirm({
            icon: 'warning',
            acceptColor: 'warn',
            message: $localize`:@@messages.actionConfirm:${DEFAULT_TRANSLATION.messages.actionConfirm}`,
            acceptClick: () =>
                this.campaignService
                    .activateCampaign(this.campaignId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.f['status'].setValue(CampaignStatus.Active);
                        if (this.campaign) {
                            this.campaign.status = CampaignStatus.Active;
                            this.adjustMenuItems();
                            this.crd.markForCheck();
                        }
                    }),
            rejectClick: () => this.confirmService.close(),
        });
    }
    private closeConfirm(): void {
        this.confirmService.confirm({
            icon: 'warning',
            acceptColor: 'warn',
            acceptLabel: $localize`:@@actions.close:${DEFAULT_TRANSLATION.actions.close}`,
            message: $localize`:@@messages.actionConfirm:${DEFAULT_TRANSLATION.messages.actionConfirm}`,
            acceptClick: () =>
                this.campaignService
                    .closeCampaign(this.campaignId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.f['status'].setValue(CampaignStatus.Closed);
                        if (this.campaign) {
                            this.campaign.status = CampaignStatus.Closed;
                            this.adjustMenuItems();
                            this.crd.markForCheck();
                        }
                    }),
            rejectClick: () => this.confirmService.close(),
        });
    }
    private createRevisionConfirm(): void {
        this.confirmService.confirm({
            icon: 'warning',
            acceptColor: 'warn',
            message: $localize`:@@messages.actionConfirm:${DEFAULT_TRANSLATION.messages.actionConfirm}`,
            acceptClick: () =>
                this.campaignService
                    .createRevision(this.campaignId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe((response) => {
                        this.newVersionCampaignId = response.id as string;
                        this.messageService.add({
                            key: 'confirm',
                            sticky: true,
                            severity: 'success',
                            summary: $localize`:@@messages.doYouWantToNavigateToTheNewCampaignVersionCreated:${DEFAULT_TRANSLATION.messages.doYouWantToNavigateToTheNewCampaignVersionCreated}`,
                        });
                    }),
            rejectClick: () => this.confirmService.close(),
        });
    }
    private lockCampaign(): void {
        this.campaignService
            .lockCampaign(this.campaignId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                if (this.campaign) {
                    this.campaign.isLocked = response.isLocked;
                    this.adjustControls();
                    this.adjustMenuItems();
                    this.crd.markForCheck();
                }
            });
    }
    private unlockCampaign(): void {
        this.campaignService
            .unlockCampaign(this.campaignId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                if (this.campaign) {
                    this.campaign.isLocked = response.isLocked;
                    this.adjustControls();
                    this.adjustMenuItems();
                    this.crd.markForCheck();
                }
            });
    }

    private adjustMenuItems() {
        this.items[0].visible = this.canReject;
        this.items[1].visible = this.canReopen;
        this.items[2].visible = this.canActivate;
        this.items[3].visible = this.canClose;
        this.items[4].visible = this.canCreateRevision;
    }
    private adjustControls() {
        if (this.campaign?.isLocked) {
            this.f['numberCustomer'].disable();
            this.f['vinShorting'].disable();
            this.f['remarks'].disable();
            this.f['type'].disable();
            this.f['title'].disable();
        } else {
            this.f['numberCustomer'].enable();
            this.f['vinShorting'].enable();
            this.f['remarks'].enable();
            this.f['type'].enable();
            this.f['title'].enable();
        }
    }

    ngOnDestroy() {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
