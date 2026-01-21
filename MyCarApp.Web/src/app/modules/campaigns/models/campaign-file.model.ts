import {
    FileDetails,
    FileDomain,
} from '@app/shared/components/file-picker/models/file.model';

export interface CampaignFile extends FileDetails {
    domain: FileDomain.Campaign;
}

export const CAMPAIGN_ALLOWED_EXTENSIONS = [
    'mp4',
    'mp3',
    'pdf',
    'jpg',
    'jpeg',
    'pjpeg',
    'pjp',
    'png',
    'csv',
    'xls',
    'xlsx',
    'txt',
    'doc',
    'docx',
    'pptx',
];
