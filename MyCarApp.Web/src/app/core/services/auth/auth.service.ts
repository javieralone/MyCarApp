import  jwtDecode  from 'jwt-decode';
import { AppConfig } from 'app/app.config';
import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
    providedIn: 'root',
})

/**
 * The login service is responsible for all matters concerning the authentication with a jwt.
 */
export class AuthService {
    static readonly jwtDefaultKey: string = 'Abp.AuthToken';
    static readonly userSessionStorageKey: string = 'currentUser';

    /** bearer token */
    private _token: string | null = null;

    set token(token: string | null) {
        this._token = token;
    }
    get token(): string | null {
        if (!this._token) {
            this._token = this.getToken();
        }
        return this._token;
    }

    get jwtStorageKey(): string {
        const tokenName = AppConfig.environmentName
            ? AuthService.jwtDefaultKey +
              '.' +
              AppConfig.environmentName.toLowerCase()
            : '';
        return tokenName;
    }

    constructor(private cookieService: CookieService) {}

    /**
     * Checks if the jwtToken is valid ( useful in Auth Guard )
     *
     * @return whether or not the token is valid
     */
    isTokenValid(token: string | null = this.token): boolean {
        if (!token) {
            return false;
        }

        const expirationDate = this.getTokenExpirationDate(token);
        if (!expirationDate) {
            return true;
        }

        return expirationDate.valueOf() > new Date().valueOf();
    }

    /**
     * checks if the jwtToken is valid
     * @return wether or not the token is valid
     */
    getTokenExpirationDate(token: string): Date | null {
        const decoded: any = jwtDecode(token);
        if (decoded.exp === undefined) {
            return null;
        }

        const date: Date = new Date(0);
        date.setUTCSeconds(decoded.exp);
        return date;
    }

    /**
     * Is used to log out.
     * The jwtToken gets deleted from the session storage
     * the auth guard service navigates to the login page on invalid token.
     */

    logout(): void {
        this.clearCurrentUser();
        window.open(AppConfig.loginPath, '_self');
    }

    /**
     * set jwtToken from the cookies
     * @param token
     */
    setToken(token: string) {
        this.cookieService.delete(this.jwtStorageKey);
        this.cookieService.set(this.jwtStorageKey, token);
    }

    /**
     * Reads jwtToken from the session storage
     *
     * @return the jwtToken
     */

    private getToken(): string | null {
        return this.cookieService.get(this.jwtStorageKey);
    }

    private clearCurrentUser(): void {
        this.cookieService.delete(this.jwtStorageKey);
        sessionStorage.removeItem(AuthService.userSessionStorageKey);
    }
}
