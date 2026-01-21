export interface Localization {
    language: string;
    dateFormat: string;
    timeFormat: string;
    calendarStart: string;
    timeZone: string;
}

export enum LocalizationLanguages {
    EnGB = 'en-GB',
    EnUS = 'en-US',
}

export enum Languages {
    EnglishUS = 'English US',
    EnglishGB = 'English GB',
}

export const TRANSLATION_LANGUAGE = [
    { label: Languages.EnglishGB, value: LocalizationLanguages.EnGB },
];

export const TRANSLATION_LANGUAGES: Record<string, any> = {
    [LocalizationLanguages.EnGB]: {
        label: Languages.EnglishGB,
        value: LocalizationLanguages.EnGB,
    },
};

export const COUNTRIES_FLAG: Record<string, string> = {
    [LocalizationLanguages.EnGB]: 'en',
};
