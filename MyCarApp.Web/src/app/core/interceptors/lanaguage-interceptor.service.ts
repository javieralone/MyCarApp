import {
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from '@app/app.config';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class LanguageInterceptor implements HttpInterceptor {
    intercept(
        req: HttpRequest<Record<string, unknown>>,
        next: HttpHandler,
    ): Observable<HttpEvent<Record<string, unknown>>> {
        const language =
            localStorage.getItem(AppConfig.language) ??
            AppConfig.general.localization.language;
        const authReq = req.clone({
            headers: req.headers.set('Culture', language),
        });
        return next.handle(authReq);
    }
}
