import { Component, OnDestroy } from '@angular/core';
import { AppConfig } from 'app/app.config';
import { EnvironmentHostName, EnvironmentName } from 'app/app.enums';
import { Subject } from 'rxjs';

@Component({
    selector: 'rework-root',
    templateUrl: './app.component.html',
})
export class AppComponent implements OnDestroy {
    destroy$: Subject<boolean> = new Subject<boolean>();
    constructor() {
        AppConfig.environmentName = this.getEnvironmentName;
    }

    get getEnvironmentName(): string {
        const hostName = window.location.hostname;
        if (hostName === EnvironmentHostName.Dev) {
            return EnvironmentName.Dev;
        }
        if (hostName === EnvironmentHostName.Test) {
            return EnvironmentName.Test;
        }
        if (hostName === EnvironmentHostName.Pro) {
            return EnvironmentName.Pro;
        }

        return EnvironmentName.Local;
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
