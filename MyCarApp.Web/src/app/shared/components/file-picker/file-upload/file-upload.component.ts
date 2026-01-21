import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    Optional,
    Output,
    Self,
} from '@angular/core';
import { FormControl, NgControl } from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { FileSizeFormatterPipe } from '@app/shared/pipes/file-pipe/file-size.pipe';
import { FilesListComponent } from '@shared/components/file-picker/files-list/files-list.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Component({
    selector: 'rework-file-upload',
    standalone: true,
    imports: [
        FileUploadModule,
        ButtonModule,
        FormsModule,
        ToastModule,
        FileSizeFormatterPipe,
        FilesListComponent,
    ],
    templateUrl: './file-upload.component.html',
    styleUrls: ['./file-upload.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileUploadComponent extends AbstractFormControlComponent<
    FormControl,
    string
> {
    @Input() label = DEFAULT_TRANSLATION.file.dropYourFilesHere;
    @Input() maxFileSize = 20971520;
    @Input() maxFileSizeTitle = '';
    /** maximum number of files to upload (null == unlimited) */
    @Input() maxFileCount: number | null = null;
    @Input() multiple = true;
    @Input('allowedExtensions')
    set allowedExtensions(fileTypes: string[] | undefined) {
        if (fileTypes) {
            this.acceptedTypes = fileTypes.map((x) => '.' + x).join(' ,');
        }
    }

    @Output() uploadFiles: EventEmitter<File[]> = new EventEmitter<File[]>();
    @Output()
    hasMoreFileCountOrSize: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() finalizeUploadFiles: EventEmitter<void> =
        new EventEmitter<void>();

    acceptedTypes = '';
    uploadedFiles: File[] = [];
    defaultTranslation = DEFAULT_TRANSLATION;

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
    ) {
        super(ngControl, cdr);
    }

    /**
     * Handle file upload  Onchange event
     * @param event
     */
    handleFileUpload(event: any): void {
        const files = [];
        files.push(...(event.files as File[]));
        if (this.hasLargeFile(files) || this.hasTooManyFiles(files)) {
            this.hasMoreFileCountOrSize.emit(true);
            return;
        }
        if (!this.multiple) this.uploadedFiles = [];
        this.uploadedFiles.push(...files);
        this.uploadFiles.emit(this.uploadedFiles);
        this.updateControl();
    }

    public removeFiles() {
        this.uploadedFiles.forEach((file) => {
            this.removeFile(file);
        });
    }

    public clearFiles() {
        this.uploadedFiles = [];
        this.updateControl();
    }

    removeFile(file: any) {
        this.uploadedFiles = this.uploadedFiles.filter((i) => i !== file);
        this.uploadFiles.emit(this.uploadedFiles);
        this.updateControl();
    }

    updateControl() {
        if (this.ngControl !== null) {
            this.control.setValue([...this.uploadedFiles]);
            // mark form control dirty and trigger change detection
            this.control.markAsDirty();
            this.cdr.markForCheck();
        }
    }

    hasTooManyFiles(files: File[]): boolean {
        return (
            (!this.multiple && files.length > 1) ||
            (this.multiple &&
                this.maxFileCount !== null &&
                files.length > this.maxFileCount)
        );
    }

    hasLargeFile(files: File[]): boolean {
        const largeSize = files.find((file) => file.size > this.maxFileSize);
        return largeSize ? true : false;
    }
}
