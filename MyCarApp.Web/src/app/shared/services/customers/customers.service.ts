import { Injectable, Injector } from '@angular/core';
import { BaseService } from '@app/core/services/base/service-base';
import { Customer } from '@app/shared/models/customer/customer.model';

@Injectable({
    providedIn: 'root',
})
export class CustomersService extends BaseService<
    Customer,
    Customer,
    Customer
> {
    constructor(injector: Injector) {
        super(injector, {
            name: 'Customers',
            path: '/Customers',
        });
    }
}
