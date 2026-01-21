import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { AppComponent } from '@app/app.component';
import {
    HTTP_INTERCEPTORS,
    provideHttpClient,
    withInterceptorsFromDi,
} from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { AuthGuard } from '@app/core/guards/auth/auth.guard';
import { RoleGuard } from '@app/core/guards/role/role.guard';
import { CommonModule } from '@angular/common';
import { AppConfig } from 'app/app.config';
import { LanguageInterceptor } from '@core/interceptors/lanaguage-interceptor.service';
import { JwtInterceptorService } from '@core/interceptors/jwt-interceptor.service';
import { ErrorInterceptor } from '@core/interceptors/error-interceptor.service';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DialogService } from 'primeng/dynamicdialog';
import { AppRoutingModule } from '@app/app-routing.module';
import { NotificationService } from './shared/components/notification/services/notification.service';
import { NotificationComponent } from '@shared/components/notification/components/notification.component';

/**
 * factory for language initialization - loads the language configuration
 */
export const initializeLanguage = (appConfig: AppConfig) => () =>
    appConfig.initializeLanguage();

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        CommonModule,
        AppRoutingModule,
        NotificationComponent,
        BrowserAnimationsModule,
    ],
    providers: [
        provideHttpClient(withInterceptorsFromDi()),
        DialogService,
        AppConfig,
        {
            provide: HTTP_INTERCEPTORS,
            useClass: ErrorInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: JwtInterceptorService,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: LanguageInterceptor,
            multi: true,
        },
        {
            provide: APP_INITIALIZER,
            useFactory: initializeLanguage,
            deps: [AppConfig],
            multi: true,
        },
        {
            provide: LOCALE_ID,
            useFactory: (confService: AppConfig) => {
                return confService.initializeSupportedLocales();
            },
            deps: [AppConfig],
        },
        NotificationService,
        MessageService,
        AuthGuard,
        RoleGuard,
        DatePipe,
    ],
    bootstrap: [AppComponent],
})
export class AppModule {}
