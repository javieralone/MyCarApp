import { $localize } from '@angular/localize/init';
import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import { HttpEvent } from '@angular/common/http';
import { catchError, Observable, of, tap, throwError } from 'rxjs';
import {
    FileDetails,
    FileUpdate,
    File as FileUpload,
} from '@app/shared/components/file-picker/models/file.model';
import { mimeType } from '@shared/components/file-picker/models/mime-type.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { BaseResponse } from '@app/core/models/base/base-resource';

@Injectable({
    providedIn: 'root',
})
export class FileService extends BaseService<
    FileUpload,
    FileUpdate,
    FileUpdate
> {
    constructor(injector: Injector) {
        super(injector, {
            name: 'files',
            path: '/File',
            labels: {
                none: 'File',
                singular: 'File',
                plural: 'Files',
            },
        });
    }

    /** get file details  List*/
    getFileDetails(endpointUrl: string): Observable<FileDetails[]> {
        return this.http
            .get<FileDetails[]>(endpointUrl)
            .pipe(catchError(() => of([])));
    }

    /** uploads a file */
    upload(
        file: File,
        endpoint?: string,
        //TODO: add optional access permissions  !
    ): Observable<HttpEvent<BaseResponse>> {
        const formData: FormData = new FormData();
        formData.append('fileDetails', file);
        return this.http
            .post<BaseResponse>(
                endpoint ? endpoint : this.endpointUrl,
                formData,
                {
                    reportProgress: true,
                    observe: 'events',
                },
            )
            .pipe(
                tap((res: any) => {
                    if (res.status === 409) {
                        this.notificationService.showError(
                            $localize`:@@messages.fileAlreadyExists:${DEFAULT_TRANSLATION.messages.fileAlreadyExists}`,
                        );
                        return;
                    }
                    if (res.status === 200 && res.body) {
                        this.notificationService.showSuccess(
                            $localize`:@@messages.successfullyUploaded:${DEFAULT_TRANSLATION.messages.successfullyUploaded}`,
                        );
                        return;
                    }
                }),
                catchError((error) => {
                    this.notificationService.showError(
                        $localize`:@@messages.errorOnUpload:${DEFAULT_TRANSLATION.messages.errorOnUpload}`,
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

    /**
     *get file content as a blob
     */
    getFile(url?: string): Observable<Blob> {
        return this.http.get(url ?? this.endpointUrl, { responseType: 'blob' });
    }

    /**download the file*/
    downloadFile(
        file: FileUpdate,
        endpointUrl?: string,
    ): Observable<Blob | undefined> {
        return this.getFile(endpointUrl).pipe(
            tap((blob) => {
                file.extension = this.getFileExtension(blob);
                blob = this.changeBlobContentType(file.extension, blob);

                const link: HTMLAnchorElement = document.createElement('a');
                const url: string = window.URL.createObjectURL(blob);

                const isSafariBrowser: boolean =
                    navigator.userAgent.indexOf('Safari') !== -1 &&
                    navigator.userAgent.indexOf('Chrome') === -1;
                if (isSafariBrowser) {
                    // if Safari open in new window to save file with random filename.
                    link.setAttribute('target', '_blank');
                }
                link.setAttribute('href', url);
                link.setAttribute('download', file.filename);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(link);
            }),
            catchError(() => {
                this.notificationService.showError(
                    $localize`:@@file.errorOnDownloadTheFile:${DEFAULT_TRANSLATION.file.errorOnDownloadTheFile}`,
                );
                return of(undefined);
            }),
        );
    }

    /** change blob's content type based on the file type  */
    private changeBlobContentType(fileType: string, blob: Blob): Blob {
        const contentType: string = mimeType[fileType];

        blob = new Blob([blob], {
            type: contentType,
        });
        return blob;
    }

    getBase64DataContent(base64: string): string {
        const binaryData: string[] = base64.split(';');
        // get the real base64 content of the file
        const base64Content: string = binaryData[1].split(',')[1];
        return base64Content;
    }

    /**  Method to convert Blob to Base64 content  */
    blobToBase64(file: Blob): Promise<any> {
        const reader = new FileReader();
        const base64 = new Promise((resolve, reject) => {
            reader.addEventListener(
                'load',
                function () {
                    resolve(reader.result);
                },
                false,
            );
            reader.addEventListener(
                'error',
                function (event) {
                    reject(event);
                },
                false,
            );

            reader.readAsDataURL(file);
        });
        return base64;
    }

    getFileExtension(blob: Blob): string {
        const contentType = blob.type;
        const extension = Object.keys(mimeType).find(
            (key) => mimeType[key] === contentType,
        );
        return extension ?? 'unknown';
    }

    isFileExtensionSupported(allowedExtensions: string[], file: File): boolean {
        if (!allowedExtensions?.length) {
            return true;
        }
        const res = allowedExtensions.includes(
            file.name.split('.').pop() as string,
        );
        if (!res) {
            const error = (allowedExtensions ?? []).join(', ').toString();
            this.notificationService.showError(
                $localize`:@@messages.errorFileTypeNotSupported: ${DEFAULT_TRANSLATION.messages.errorFileTypeNotSupported} ${error}`,
            );
        }
        return res;
    }

    handleFileSizeOrLimitError(hasMoreFileCountOrSize: boolean): void {
        if (!hasMoreFileCountOrSize) return;
        this.notificationService.showError(
            $localize`:@@messages.errorLimitReached:${DEFAULT_TRANSLATION.messages.errorLimitReached}`,
        );
    }
}
