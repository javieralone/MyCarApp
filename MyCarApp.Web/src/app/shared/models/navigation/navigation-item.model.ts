/**
 * interface for navigation item
 */
export interface NavigationItem {
    label: string;
    description?: string;
    icon?: string;
    type?: 'item' | 'subheading';
    show?: boolean; // can be used to hide navigation item
    // action (route or/and callback)
    route?: string;
    callback?: () => any;
    // links to parent and children
    parent?: NavigationItem;
    items?: NavigationItem[];
    // active
    active?: boolean;
    childActive?: boolean;
    // badge
    badge?: string;
    badgeColor?: string;
    // class
    customClass?: string;
    // will check the accessible modules and hide the item if no access
    module?: string;
    // will check if a specific user permission is available
    permission?: string;
    // result after checking if user has permission
    hasPermission?: boolean;
    // result after checking if user has permission
    position?: number;
    routerLink?: string[],
    // breadcrumb
    breadcrumb?:string,
    // external url
    url?: string[],
    // disable item
    disabled?: boolean,
    visible?: boolean,
}

export interface Navigation {
    label?: string,
    icon?: string,
    separator?: boolean,
    items: NavigationItem[]
}
