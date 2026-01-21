import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, mergeMap, retryWhen, take } from 'rxjs/operators';

/**
 * Error Interceptor that handles HTTP errors with retry logic
 */
@Injectable({
    providedIn: 'root',
})
export class ErrorInterceptor implements HttpInterceptor {
    private readonly maxRetryAttempts = 3;
    private readonly retryDelayMs = 1000;

    constructor() {}

    intercept(
        req: HttpRequest<any>,
        next: HttpHandler
    ): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            retryWhen((errors: Observable<HttpErrorResponse>) =>
                errors.pipe(
                    mergeMap((error: HttpErrorResponse, retryAttempt: number) => {
                        // Only retry on server errors, network errors, or timeouts
                        if (this.shouldRetry(error, retryAttempt)) {
                            const delay = this.calculateRetryDelay(retryAttempt);
                            console.warn(
                                `Request failed with error ${error.status}. Retrying in ${delay}ms... (Attempt ${retryAttempt + 1}/${this.maxRetryAttempts})`
                            );
                            return timer(delay);
                        }

                        // Don't retry - throw the error
                        return throwError(() => error);
                    }),
                    take(this.maxRetryAttempts)
                )
            ),
            catchError((error: HttpErrorResponse) => {
                // Log the error for debugging
                this.logError(error, req);

                // Return the error to be handled by other interceptors or components
                return throwError(() => error);
            })
        );
    }

    /**
     * Determine if the request should be retried
     */
    private shouldRetry(error: HttpErrorResponse, retryAttempt: number): boolean {
        // Don't retry if we've exceeded max attempts
        if (retryAttempt >= this.maxRetryAttempts) {
            return false;
        }

        // Don't retry authentication or authorization errors
        if (error.status === 401 || error.status === 403) {
            return false;
        }

        // Don't retry client errors (4xx) except for specific cases
        if (error.status >= 400 && error.status < 500) {
            // Retry on specific client errors that might be temporary
            return error.status === 408 || error.status === 429; // Timeout or Too Many Requests
        }

        // Retry on server errors (5xx), network errors (status 0), and timeouts
        return (
            error.status >= 500 ||
            error.status === 0 ||
            error.message.toLowerCase().includes('timeout') ||
            error.message.toLowerCase().includes('network')
        );
    }

    /**
     * Calculate retry delay with exponential backoff
     */
    private calculateRetryDelay(retryAttempt: number): number {
        return this.retryDelayMs * Math.pow(2, retryAttempt);
    }

    /**
     * Log error details for debugging
     */
    private logError(error: HttpErrorResponse, request: HttpRequest<any>): void {
        const errorMessage = {
            status: error.status,
            statusText: error.statusText,
            url: request.url,
            method: request.method,
            message: error.message,
            timestamp: new Date().toISOString(),
        };

        console.error('HTTP Error:', errorMessage);

        // You can extend this to send errors to a logging service
        // this.loggingService.logError(errorMessage);
    }
}
