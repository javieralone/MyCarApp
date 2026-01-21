import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { LayoutService } from '@app/core/services/layout/layout.service';
import { AppConfig } from '@app/app.config';
import { EnvironmentName, environmentNameColor } from '@app/app.enums';
import { Observable } from 'rxjs';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { UserService } from '@app/modules/users/services/user.service';
import { SelectItem } from 'primeng/api';
import {
    COUNTRIES_FLAG,
    TRANSLATION_LANGUAGE,
} from '@app/shared/models/localization/localization.model';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { BreadcrumbComponent } from '@app/shared/components/breadcrumb/breadcrumb.component';
import { AsyncPipe, CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
@Component({
    selector: 'rework-header',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        AsyncPipe,
        FormsModule,
        DropdownModule,
        BreadcrumbComponent,
        TagModule,
    ],
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
    @ViewChild('menubutton') menuButton!: ElementRef;
    get language(): string {
        return this._language;
    }

    set language(value: string) {
        if (value !== this._language) {
            localStorage.setItem(AppConfig.language, value);
            window.location.reload();
        }
    }

    environmentName = AppConfig.environmentName;
    showEnvironmentName = AppConfig.environmentName != EnvironmentName.Pro;
    environmentNameColor = environmentNameColor;
    defaultProfilePic = 'assets/layout/images/default-profile-picture.png';
    flagPlaceholder = 'assets/images/flag/flag_placeholder.png';
    countries: SelectItem[] = TRANSLATION_LANGUAGE;
    countriesFlag = COUNTRIES_FLAG;
    currentUser$!: Observable<UserUpdate | undefined>;
    private _language: string;

    constructor(
        public layoutService: LayoutService,
        private userService: UserService,
    ) {
        this._language =
            localStorage.getItem(AppConfig.language) ??
            AppConfig.general.localization.language;
    }

    onMenuButtonClick() {
        this.layoutService.onMenuToggle();
    }

    ngOnInit(): void {
        this.currentUser$ = this.userService.currentUser$;
    }

    onChange(event: any) {
        const value = event.value;
        this.language = value;
    }
}
