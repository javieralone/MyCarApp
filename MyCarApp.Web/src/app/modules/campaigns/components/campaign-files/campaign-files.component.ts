import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FileUploadComponent } from '@shared/components/file-picker/file-upload/file-upload.component';
import {
    CAMPAIGN_ALLOWED_EXTENSIONS,
    CampaignFile,
} from '@app/modules/campaigns/models/campaign-file.model';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
    FILE_UPLOAD_CONFIG_DEFAULT,
    FileUploadConfig,
    UploadFile,
} from '@app/shared/components/file-picker/models/file.model';
import { ProgressBarModule } from 'primeng/progressbar';
import { ButtonModule } from 'primeng/button';
import { FileService } from '@app/shared/components/file-picker/services/file.service';
import { Campaign } from '@app/modules/campaigns/models/campaign.model';

@Component({
    selector: 'rework-campaign-files',
    standalone: true,
    imports: [
        FileUploadComponent,
        TableBaseComponent,
        ReactiveFormsModule,
        ProgressBarModule,
        ButtonModule,
    ],
    templateUrl: './campaign-files.component.html',
    styleUrl: './campaign-files.component.scss',
})
export class CampaignFilesComponent implements OnDestroy {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<CampaignFile>
        | undefined;

    @ViewChild(FileUploadComponent) fileUploadComponent:
        | FileUploadComponent
        | undefined;

    @Input() set campaignId(id: string) {
        if (!id) {
            return;
        }
        this._campaignId = id;
        this.getFileDetails();
    }
    get isCampaignLocked(): boolean {
        return this.currentCampaign?.isLocked ?? false;
    }

    defaultTranslation = DEFAULT_TRANSLATION;
    filePickerConfig: FileUploadConfig = {
        ...FILE_UPLOAD_CONFIG_DEFAULT,
        ...{
            enableBrowse: false,
            allowedExtensions: CAMPAIGN_ALLOWED_EXTENSIONS,
            multiple: true,
            fileLimit: 10,
            fileSizeLimit: 104857600, // 100 MB
        },
    };
    currentCampaign: Campaign | undefined;
    tableColumns!: TableColumnValue<CampaignFile>[];
    uploadedFiles: CampaignFile[] = [];
    importFC: FormControl = new FormControl([]);
    private file: UploadFile = new UploadFile();
    private destroy$ = new Subject<boolean>();
    private _campaignId!: string;
    isLocked: boolean = false;

    rowItems: MenuItem[] = this.createFilesMenu(this.isCampaignLocked);

    constructor(
        private campaignService: CampaignService,
        private confirmService: ConfirmService,
        public fileService: FileService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.campaignService.currentCampaign$
            .pipe(takeUntil(this.destroy$))
            .subscribe((campaign) => {
                this.currentCampaign = campaign;
                this.rowItems = this.createFilesMenu(campaign?.isLocked);
            });
    }

    onUploadingFiles(): void {
        const allowedExtensions = <string[]>(
            this.filePickerConfig.allowedExtensions
        );
        const filesToUpload: File[] = this.importFC.value as File[];

        if (!filesToUpload || filesToUpload.length === 0) {
            return;
        }

        // Validate all files
        const validFiles = filesToUpload.filter((file) =>
            this.fileService.isFileExtensionSupported(allowedExtensions, file),
        );

        if (validFiles.length === 0) {
            return;
        }

        this.uploadFiles(validFiles);
    }

    private getFileDetails(): void {
        this.campaignService
            .getCampaignFiles(this._campaignId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((files: any) => {
                this.uploadedFiles = files.fileDetails;
                this.refresh();
            });
    }
    private confirmRemoveFile(file: CampaignFile): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToRemoveThisFile: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToRemoveThisFile}`,
            acceptClick: () => this.removeFile(file),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }
    private removeFile(file: CampaignFile): void {
        this.campaignService
            .deleteCampaignFiles(this._campaignId, file.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.uploadedFiles = this.uploadedFiles.filter(
                    (uploadedFile) => uploadedFile.id !== file.id,
                );
                this.refresh();
            });
    }
    private downloadFile(file: CampaignFile): void {
        this.campaignService
            .downloadCampaignFiles(this._campaignId, file)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {});
    }
    private getTableColumns(): TableColumnValue<CampaignFile>[] {
        const numberColumn = new TableColumnValue(
            'fileName',
            $localize`:@@campaign.fileName:${DEFAULT_TRANSLATION.campaign.fileName}`,
            ColumnType.Text,
            true,
            false,
        );

        return [numberColumn];
    }

    private uploadFiles(filesToUpload: File[]): void {
        const uploadFile: UploadFile = this.file;
        uploadFile.inProgress = true;

        // Upload files sequentially to avoid overwhelming the server
        this.uploadFilesSequentially(filesToUpload, 0);
    }

    private uploadFilesSequentially(files: File[], index: number): void {
        if (index >= files.length) {
            // All files uploaded, refresh the file list and clear form control
            this.getFileDetails();
            this.clearFormControl();
            return;
        }

        const fileToUpload = files[index];
        this.campaignService
            .uploadCampaignFiles(this._campaignId, fileToUpload)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (res: any) => {
                    if (res.status === 200 && res.body) {
                        // Upload next file
                        this.uploadFilesSequentially(files, index + 1);
                    }
                },
                error: (error) => {
                    console.error(
                        `Error uploading file ${fileToUpload.name}:`,
                        error,
                    );
                    // Continue with next file even if one fails
                    this.uploadFilesSequentially(files, index + 1);
                },
            });
    }
    private refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }

    private clearFormControl(): void {
        this.importFC.setValue([]);
        this.importFC.markAsPristine();
        this.importFC.markAsUntouched();
        // Force change detection to update the UI
        this.importFC.updateValueAndValidity();

        // Clear the file upload component's internal state
        if (this.fileUploadComponent) {
            this.fileUploadComponent.clearFiles();
        }
    }
    createFilesMenu(isLocked?: boolean): MenuItem[] {
        const menuItems = [
            {
                ...MENU_ITEM_TEMPLATES.DOWNLOAD,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: CampaignFile) =>
                    this.downloadFile(resource),
            },
            {
                ...MENU_ITEM_TEMPLATES.DELETE,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: CampaignFile) =>
                    this.confirmRemoveFile(resource),
                visible: () => !isLocked,
            },
        ];

        return menuItems;
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
