import { Component } from '@angular/core';
import { Navigation } from '@shared/models/navigation/navigation-item.model';
import { NavigationItemComponent } from '@app/core/components/navigation-item/navigation-item.component';
import { CommonModule } from '@angular/common';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ApplicationIcons } from '@configs/icons.config';
import { AppConfig } from '@app/app.config';

@Component({
    selector: 'rework-navigation',
    standalone: true,
    imports: [CommonModule, NavigationItemComponent],
    templateUrl: './navigation.component.html',
})
export class NavigationComponent {
    currentUser!: UserUpdate | undefined;

    constructor() {}
    navigationItems: Navigation[] = [
        {
            items: [
                {
                    icon: ApplicationIcons.CHECKLIST,
                    label: $localize`:@@navigation.projects: ${DEFAULT_TRANSLATION.navigation.projects}`,
                    position: 1,
                    route: '/projects',
                    routerLink: ['/projects'],
                    show: true,
                },
                {
                    icon: ApplicationIcons.SETTINGS,
                    label: $localize`:@@navigation.administration:${DEFAULT_TRANSLATION.navigation.administration}`,
                    position: 2,
                    items: [
                        {
                            icon: ApplicationIcons.CAR,
                            label: $localize`:@@navigation.brandsAndModels:${DEFAULT_TRANSLATION.navigation.brandsAndModels}`,
                            position: 2,
                            route: '/administration/brands',
                            routerLink: ['/administration/brands'],
                        },
                        {
                            icon: ApplicationIcons.WRENCH,
                            label: $localize`:@@navigation.tools:${DEFAULT_TRANSLATION.navigation.tools}`,
                            position: 3,
                            route: '/administration/tools',
                            routerLink: ['/administration/tools'],
                        },
                        {
                            icon: ApplicationIcons.LIST,
                            label: $localize`:@@navigation.toolsets:${DEFAULT_TRANSLATION.navigation.toolsets}`,
                            position: 4,
                            route: '/administration/toolsets',
                            routerLink: ['/administration/toolsets'],
                        },
                    ],
                },
                {
                    icon: ApplicationIcons.Flag,
                    label: $localize`:@@navigation.eApps:${DEFAULT_TRANSLATION.navigation.eApps}`,
                    position: 2,
                    url: [AppConfig.loginPath],
                    disabled: false,
                    show: true,
                },
            ],
        },
    ];

    get model(): Navigation[] {
        return this.navigationItems;
    }
}
