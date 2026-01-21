import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { TruncatePipe } from '@app/shared/pipes/truncate/truncate.pipe';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'rework-files-list',
    standalone: true,
    imports: [
        CommonModule,
        FileUploadModule,
        ButtonModule,
        FormsModule,
        ToastModule,
        TruncatePipe,
    ],
    templateUrl: './files-list.component.html',
    styleUrls: ['./files-list.component.scss'],
})
export class FilesListComponent {
    @Input() files: any[] = [];
    @Input() showImagePreview = false;
    @Output() deleteFile: EventEmitter<File> = new EventEmitter<File>();

    removeFile(event: Event, file: any) {
        event.stopPropagation();
        this.deleteFile.emit(file);
    }
}
