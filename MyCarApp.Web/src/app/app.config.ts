import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { loadTranslations } from '@angular/localize';
import { GeneralSettings } from '@shared/models/settings/settings.model';
import { LocalizationLanguages } from '@shared/models/localization/localization.model';
import localeUs from '@angular/common/locales/en';
import { registerLocaleData } from '@angular/common';

@Injectable()
export class AppConfig {
    static readonly loginPath: string = environment.eAppsUrl;
    static apiUrl: string = environment.apiUrl;
    static environmentName: string;
    static language = 'language';
    static general: GeneralSettings = {
        siteName: 'Rework',
        localization: {
            language: LocalizationLanguages.EnGB,
            dateFormat: ' DD-MM-YYYY',
            timeFormat: '24h',
            calendarStart: 'monday',
            timeZone: 'Europe/Berlin',
        },
    };

    initializeLanguage(): Promise<void> | void {
        const language = localStorage.getItem(AppConfig.language);
        if (language && language !== AppConfig.general.localization.language) {
            return fetch(`/assets/i18n/${language}.json`)
                .then((response) => response.json())
                .then((response) => {
                    loadTranslations(response.translations);
                })
                .catch(() => {
                    console.log(
                        `language ${language} not found, fallback to english`,
                    );
                });
        }
    }

    initializeSupportedLocales() {
        registerLocaleData(localeUs, LocalizationLanguages.EnUS);
        const language = localStorage.getItem(AppConfig.language);
        switch (language) {
            case LocalizationLanguages.EnUS: {
                document.documentElement.lang = language;
                break;
            }
        }
        return language ?? AppConfig.general.localization.language;
    }

    static localNumberFormat() {
        return localStorage.getItem(AppConfig.language) ===
            AppConfig.general.localization.language
            ? AppConfig.general.localization.language
            : LocalizationLanguages.EnUS;
    }
}
