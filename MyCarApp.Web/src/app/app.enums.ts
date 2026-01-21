import { TagSeverity } from '@app/shared/models/tag-severity/tag-severity';

export enum EnvironmentName {
    Local = 'LOCAL',
    Dev = 'DEV',
    Test = 'TEST',
    Pro = 'PRO',
}

export enum EnvironmentHostName {
    Local = 'localhost',
    Dev = 'rework-dev.formeld.com',
    Test = 'rework-test.formeld.com',
    Pro = 'rework.formeld.com',
}

export const environmentNameColor: Record<string, TagSeverity> = {
    [EnvironmentName.Local]: 'info',
    [EnvironmentName.Dev]: 'secondary',
    [EnvironmentName.Test]: 'success',
};
