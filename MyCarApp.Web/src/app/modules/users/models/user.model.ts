import { BaseResource } from '@app/core/models/base/base-resource';
import { UserRole } from '@modules/users/enums/user-role.enum';

export interface UserUpdate {
    userName: string;
    email: string;
    role: UserRole;
}

export interface User extends BaseResource {
    id: string;
    userName: string;
    email: string;
    role: UserRole;
}
