import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

/**
 * Selective Retry Interceptor for specific endpoints
 * This interceptor allows you to configure different retry strategies for different endpoints
 */
@Injectable({
    providedIn: 'root',
})
export class SelectiveRetryInterceptor implements HttpInterceptor {
    private retryConfigs = new Map<string, RetryConfig>([
        // Example: Retry campaign-related endpoints more aggressively
        ['/api/campaigns', { maxRetries: 5, delay: 500, backoff: true }],
        ['/api/projects', { maxRetries: 3, delay: 1000, backoff: true }],
        // Example: Don't retry authentication endpoints
        ['/api/auth', { maxRetries: 0, delay: 0, backoff: false }],
    ]);

    constructor() {}

    intercept(
        req: HttpRequest<any>,
        next: HttpHandler
    ): Observable<HttpEvent<any>> {
        const config = this.getRetryConfig(req.url);

        if (config.maxRetries === 0) {
            // No retry for this endpoint
            return next.handle(req);
        }

        return this.handleWithRetry(req, next, config, 0);
    }

    private handleWithRetry(
        req: HttpRequest<any>,
        next: HttpHandler,
        config: RetryConfig,
        attemptCount: number
    ): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                if (this.shouldRetry(error, attemptCount, config)) {
                    const delay = config.backoff
                        ? config.delay * Math.pow(2, attemptCount)
                        : config.delay;

                    console.warn(
                        `Retrying request to ${req.url} in ${delay}ms... (Attempt ${attemptCount + 1}/${config.maxRetries})`
                    );

                    return timer(delay).pipe(
                        switchMap(() => this.handleWithRetry(req, next, config, attemptCount + 1))
                    );
                }

                return throwError(() => error);
            })
        );
    }

    private shouldRetry(
        error: HttpErrorResponse,
        attemptCount: number,
        config: RetryConfig
    ): boolean {
        if (attemptCount >= config.maxRetries) {
            return false;
        }

        // Don't retry client errors except for specific cases
        if (error.status >= 400 && error.status < 500) {
            return error.status === 408 || error.status === 429;
        }

        // Retry server errors and network issues
        return error.status >= 500 || error.status === 0;
    }

    private getRetryConfig(url: string): RetryConfig {
        for (const [pattern, config] of this.retryConfigs.entries()) {
            if (url.includes(pattern)) {
                return config;
            }
        }

        // Default config
        return { maxRetries: 2, delay: 1000, backoff: true };
    }
}

interface RetryConfig {
    maxRetries: number;
    delay: number;
    backoff: boolean;
}
