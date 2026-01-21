import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { MenuItemComponent } from '@shared/components/menu/menu-item/menu-item.component';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'rework-menu',
    standalone: true,
    imports: [CommonModule, ButtonModule, TooltipModule, MenuItemComponent],
    templateUrl: './menu.component.html',
    styleUrls: ['./menu.component.scss'],
    changeDetection: ChangeDetectionStrategy.Default,
})
export class MenuComponent {
    @Input() type: MenuItemType | undefined;

    /**
     * Menu items
     */
    @Input('items')
    set _items(items: MenuItem[]) {
        this.items = items;
    }

    /** context to be passed to callbacks */
    @Input() context: any;

    /**
     * layout 'row' | 'column'
     */
    @Input()
    layout: 'row' | 'column' | null = 'row';

    /**
     * layout align 'start' | 'center' | 'end'
     */
    @Input() layoutAlign: 'start' | 'center' | 'end' = 'start';

    items: MenuItem[] | undefined;
}
