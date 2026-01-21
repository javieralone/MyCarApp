import { Route } from '@angular/router';
import { Observable } from 'rxjs';

export class Breadcrumb {
    displayName!: string;
    terminal!: boolean;
    url!: string;
    route!: Route | null;
    
    // Properties for entity name resolution
    entityType?: string;
    entityId?: string;
    resolvedName$?: Observable<string>;
    isResolving?: boolean = false;
}
