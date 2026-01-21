import { Component, Input } from '@angular/core';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MenuComponent } from '@shared/components/menu/menu/menu.component';
import { MenuModule } from 'primeng/menu';

@Component({
    selector: 'rework-content-wrapper',
    templateUrl: './content-wrapper.component.html',
    styleUrls: ['./content-wrapper.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        DialogModule,
        MenuComponent,
        ProgressSpinnerModule,
        MenuModule,
    ],
})
export class ContentWrapperComponent {
    @Input() header!: string;
    @Input() minHeight = 200;
    @Input() menuItems: MenuItem[] | undefined = undefined;
    @Input() isLoading = false;
    @Input() isLoadingLabel = 'Loading...';

    headerText = () => $localize`:${this.header}`;
}
