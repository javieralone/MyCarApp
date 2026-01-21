import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import { User, UserUpdate } from '@app/modules/users/models/user.model';
import {
    BehaviorSubject,
    catchError,
    Observable,
    of,
    tap,
    throwError,
} from 'rxjs';
import { AppConfig } from '@app/app.config';
import { HttpErrorResponse } from '@angular/common/http';
import { UserRole } from '@modules/users/enums/user-role.enum';

@Injectable({
    providedIn: 'root',
})
export class UserService extends BaseService<User, User, User> {
    static readonly currentUserEndpoint: string = '/Users/info';
    private _currentUser$: BehaviorSubject<UserUpdate | undefined> =
        new BehaviorSubject<UserUpdate | undefined>(undefined);

    get currentUser$(): Observable<UserUpdate | undefined> {
        return this._currentUser$.asObservable();
    }
    get currentUser(): UserUpdate | undefined {
        return this._currentUser$.value;
    }
    constructor(injector: Injector) {
        super(injector, {
            name: 'User',
            path: ' /Users',
            labels: {
                none: 'User',
                singular: 'User',
                plural: 'Users',
            },
        });
    }

    /**
     * get current (logged in) user  object and push data to Behavior subject
     */

    getCurrentUser(): Observable<UserUpdate> {
        if (this.currentUser) {
            // Emit the current user if already available
            return of(this.currentUser);
        } else {
            // Fetch the user data from the server
            return this.http
                .get<UserUpdate>(
                    `${AppConfig.apiUrl}${UserService.currentUserEndpoint}`,
                )
                .pipe(
                    tap((user) => this._currentUser$.next(user)), // Save the user data
                    catchError((error: HttpErrorResponse) => {
                        window.open(AppConfig.loginPath, '_self');
                        return throwError(
                            () =>
                                new Error(
                                    `Error Code: ${error.status}\nMessage: ${error.message}`,
                                ),
                        );
                    }),
                );
        }
    }
    /**
     * checks if current connected user is Master Key User or Project Manager or Admin
     */
    get isMasterKeyUserOrProjectManagerOrAdmin(): boolean {
        return (
            this.currentUser?.role === UserRole.MasterKeyUser ||
            this.currentUser?.role === UserRole.ProjectManager ||
            this.currentUser?.role === UserRole.Admin
        );
    }
}
