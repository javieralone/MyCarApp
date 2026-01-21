import { BadgeModule } from 'primeng/badge';
import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { PanelModule, Panel } from 'primeng/panel';
import { PanelMenuItem } from '@shared/components/panel/models/panel-menu-item.model';
@Component({
    selector: 'rework-panel',
    standalone: true,
    imports: [CommonModule, PanelModule, BadgeModule],
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.scss',
})
export class PanelComponent {
    @Input() collapsed = true;
    @Input() showFooter = false;
    @Input() showBadge = true;
    @Input() panelMenuItem!: PanelMenuItem;
    
    @ViewChild(Panel) panel!: Panel;

    togglePanel(event: MouseEvent): void {
        this.panel.toggle(event);
    }
}
