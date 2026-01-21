import { BaseService } from '@app/core/services/base/service-base';
import { Injectable, Injector } from '@angular/core';
import {
    Brand,
    BrandUpdate,
} from '@app/modules/administration/models/brands-and-models/brand.model';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class BrandService extends BaseService<Brand, BrandUpdate, BrandUpdate> {
    public _currentBrandId$: BehaviorSubject<string | undefined> =
        new BehaviorSubject<string | undefined>(undefined);

    get currentBrandId$(): Observable<string | undefined> {
        return this._currentBrandId$.asObservable();
    }
    get currentBrandId(): string | undefined {
        return this._currentBrandId$.value;
    }
    get brand(): Brand | undefined {
        return this._brand$.getValue();
    }

    _brand$ = new BehaviorSubject<Brand | undefined>(undefined);

    constructor(injector: Injector) {
        super(injector, {
            name: 'Brands',
            path: '/Brands',
            entityType: 'Brand',
            labels: {
                none: 'Brand',
                singular: 'Brand',
                plural: 'Brands',
            },
        });
    }

    getBrand(id: string): Observable<Brand> {
        return this.getById(id).pipe(
            tap((result) => this._brand$.next(result)),
        );
    }
}
