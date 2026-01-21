import {
    FileDetails,
    FileDomain,
} from '@app/shared/components/file-picker/models/file.model';

export interface StepFile extends FileDetails {
    domain: FileDomain.Step;
    order: number;
}

export const STEP_ALLOWED_EXTENSIONS = [
    'mp4',
    'mp3',
    'pdf',
    'jpg',
    'jpeg',
    'pjpeg',
    'pjp',
    'png',
    'PNG',
    'csv',
    'xls',
    'xlsx',
    'txt',
    'doc',
    'docx',
    'pptx',
];
