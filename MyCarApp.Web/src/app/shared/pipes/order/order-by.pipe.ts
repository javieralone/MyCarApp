import { Pipe, PipeTransform } from '@angular/core';
import { orderBy as _orderBy } from 'lodash-es';

/*
 @For="let c of oneDimArray | sortBy:'asc'"
 @For="let c of arrayOfObjects | sortBy:'asc':'propertyName'"
 */
@Pipe({ name: 'orderBy', standalone: true })
export class OrderByPipe implements PipeTransform {
    transform(
        value: any[],
        order: boolean | 'asc' | 'desc' = 'asc',
        column: string = '',
    ): any[] {
        if (!value || !order) {
            return value;
        } // no array
        if (value.length <= 1) {
            return value;
        } // array with only one item
        if (!column || column === '') {
            if (order === 'asc') {
                return value.sort();
            } else {
                return value.sort().reverse();
            }
        } // sort 1d array
        return _orderBy(value, [column], [order]);
    }
}
