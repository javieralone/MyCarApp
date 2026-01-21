import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FileUploadComponent } from '@shared/components/file-picker/file-upload/file-upload.component';

import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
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
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import {
    STEP_ALLOWED_EXTENSIONS,
    StepFile,
} from '@app/modules/campaign-steps/models/step/step-file.model';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';

@Component({
    selector: 'rework-step-media',
    standalone: true,
    imports: [
        FileUploadComponent,
        TableBaseComponent,
        ReactiveFormsModule,
        ProgressBarModule,
        ButtonModule,
    ],
    templateUrl: './step-media.component.html',
    styleUrl: './step-media.component.scss',
})
export class StepMediaComponent implements OnDestroy {
    @Input() step!: Step;

    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<StepFile>
        | undefined;

    @ViewChild(FileUploadComponent) fileUploadComponent:
        | FileUploadComponent
        | undefined;

    @Input() set stepId(id: string) {
        if (!id) {
            return;
        }
        this._stepId = id;
        this.getFileDetails();
    }

    defaultTranslation = DEFAULT_TRANSLATION;
    filePickerConfig: FileUploadConfig = {
        ...FILE_UPLOAD_CONFIG_DEFAULT,
        ...{
            enableBrowse: false,
            allowedExtensions: STEP_ALLOWED_EXTENSIONS,
            multiple: true,
            fileLimit: 10, // Allow up to 10 files
            fileSizeLimit: 104857600, // 100 MB
        },
    };

    tableColumns!: TableColumnValue<StepFile>[];
    uploadedFiles: StepFile[] = [];
    importFC: FormControl = new FormControl([]);
    private file: UploadFile = new UploadFile();
    private destroy$ = new Subject<boolean>();
    private _stepId!: string;

    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DOWNLOAD,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepFile) =>
                this.downloadFile(resource),
        },
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepFile) =>
                this.confirmRemoveFile(resource),
            visible: () => !this.step.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.UP,
            click: (event: MouseEvent, resource: StepFile) => {
                this.reorderStep(resource, resource.order - 1);
            },
            visible: () => !this.step.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWN,
            click: (event: MouseEvent, resource: StepFile) => {
                this.reorderStep(resource, resource.order + 1);
            },
            visible: () => !this.step.isCampaignLocked,
        },
    ];

    constructor(
        private stepService: StepService,
        private confirmService: ConfirmService,
        public fileService: FileService,
    ) {
        this.tableColumns = this.getTableColumns();
    }

    onUploadingFiles(): void {
        const allowedExtensions = <string[]>(
            this.filePickerConfig.allowedExtensions
        );
        const filesToUpload: File[] = this.importFC.value as File[];

        if (!filesToUpload || filesToUpload.length === 0) {
            return;
        }

        const validFiles = filesToUpload.filter((file) =>
            this.fileService.isFileExtensionSupported(allowedExtensions, file),
        );

        if (validFiles.length === 0) {
            return;
        }

        this.uploadFiles(validFiles);
    }
    private reorderStep(file: StepFile, order: number): void {
        this.stepService
            .orderMediaFile(this._stepId, file.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    private getFileDetails(): void {
        this.stepService
            .getStepFiles(this._stepId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((files: any) => {
                this.uploadedFiles = files.fileDetails;
            });
    }
    private confirmRemoveFile(file: StepFile): void {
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
    private removeFile(file: StepFile): void {
        this.stepService
            .deleteStepFiles(this._stepId, file.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.uploadedFiles = this.uploadedFiles.filter(
                    (uploadedFile) => uploadedFile.id !== file.id,
                );
                this.refresh();
            });
    }
    private downloadFile(file: StepFile): void {
        this.stepService
            .downloadStepFiles(this._stepId, file)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {});
    }
    private getTableColumns(): TableColumnValue<StepFile>[] {
        const numberColumn = new TableColumnValue(
            'fileName',
            $localize`:@@stepMedia.fileName:${DEFAULT_TRANSLATION.stepMedia.fileName}`,
            ColumnType.Text,
            false,
            true,
        );

        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@stepMedia.order:${DEFAULT_TRANSLATION.stepMedia.order}`,
            ColumnType.Text,
            false,
            true,
        );

        return [orderColumn, numberColumn];
    }

    private uploadFiles(filesToUpload: File[]): void {
        const uploadFile: UploadFile = this.file;
        uploadFile.inProgress = true;

        this.uploadFilesSequentially(filesToUpload, 0);
    }

    private uploadFilesSequentially(files: File[], index: number): void {
        if (index >= files.length) {
            this.getFileDetails();
            this.clearFormControl();
            return;
        }

        const fileToUpload = files[index];
        this.stepService
            .uploadStepFiles(this._stepId, fileToUpload)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (res: any) => {
                    if (res.status === 200 && res.body) {
                        this.uploadFilesSequentially(files, index + 1);
                    }
                },
                error: (error) => {
                    console.error(
                        `Error uploading file ${fileToUpload.name}:`,
                        error,
                    );
                    this.uploadFilesSequentially(files, index + 1);
                },
            });
    }
    private refresh(): void {
        this.getFileDetails();
    }

    private clearFormControl(): void {
        this.importFC.setValue([]);
        this.importFC.markAsPristine();
        this.importFC.markAsUntouched();
        this.importFC.updateValueAndValidity();

        if (this.fileUploadComponent) {
            this.fileUploadComponent.clearFiles();
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
