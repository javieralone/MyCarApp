import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

/**
 * JWT Interceptor that adds authentication headers and handles auth-specific errors
 */
@Injectable({
    providedIn: 'root',
})
export class JwtInterceptorService implements HttpInterceptor {
    constructor(private authService: AuthService, private router: Router) {}

    /**
     * Insert Auth header into each request and handle authentication errors.
     */
    public intercept(
        req: HttpRequest<Record<string, unknown>>,
        next: HttpHandler
    ): Observable<HttpEvent<Record<string, unknown>>> {
        const token: string | null = this.authService.token;

        // Add JWT token to request if available
        if (token && token !== '' && token != null && token !== 'undefined') {
            req = this.addTokenHeader(req, token);
        }

        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401) {
                    // Unauthorized - token is invalid or expired
                    this.authService.logout();
                    return throwError(() => error);
                } else if (error.status === 403) {
                    // Forbidden - user doesn't have permission
                    this.router.navigate(['/access-denied']);
                    return throwError(() => error);
                }
                
                // Let other interceptors handle other errors
                return throwError(() => error);
            })
        );
    }

    /**
     * Add authorization header with JWT token
     */
    private addTokenHeader(request: HttpRequest<any>, token: string): HttpRequest<any> {
        return request.clone({
            setHeaders: {
                authorization: `Bearer ${token}`,
            },
        });
    }
}
