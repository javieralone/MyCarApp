import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MenuItem as PrimeNGMenuItem, PrimeIcons } from 'primeng/api';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ApplicationIcons } from '@configs/icons.config';

export enum MenuItemTemplates {
    VIEW = 'VIEW',
    DELETE = 'DELETE',
    CREATE = 'CREATE',
    EDIT = 'EDIT',
    SAVE = 'SAVE',
    IMPORT = 'IMPORT',
    EXPORT = 'EXPORT',
    COPY = 'COPY',
    REFRESH = 'REFRESH',
    RETURN = 'RETURN',
    DOWNLOAD = 'DOWNLOAD',
    CANCEL = 'CANCEL',
    CLOSE = 'CLOSE',
    MENU = 'MENU',
    SEND = 'SEND',
    SEARCH = 'SEARCH',
    EDITOR = 'EDITOR',
    UP = 'UP',
    DOWN = 'DOWN',
    UPDOWN = 'UPDOWN',
    LOCK = 'LOCK',
    UNLOCK = 'UNLOCK',
}

export const MENU_ITEM_TEMPLATES: Record<MenuItemTemplates, MenuItem> = {
    [MenuItemTemplates.DOWNLOAD]: {
        label: $localize`:@@actions.download:${DEFAULT_TRANSLATION.actions.download}`,
        tooltip: $localize`:@@actions.download:${DEFAULT_TRANSLATION.actions.download}`,
        icon: ApplicationIcons.DOWNLOAD,
        type: MenuItemType.ICON,
    },
    [MenuItemTemplates.VIEW]: {
        label: $localize`:@@actions.view:${DEFAULT_TRANSLATION.actions.view}`,
        tooltip: $localize`:@@actions.view:${DEFAULT_TRANSLATION.actions.view}`,
        icon: ApplicationIcons.VIEW,
        type: MenuItemType.ICON,
    },
    [MenuItemTemplates.DELETE]: {
        label: $localize`:@@actions.delete:${DEFAULT_TRANSLATION.actions.delete}`,
        tooltip: $localize`:@@actions.delete:${DEFAULT_TRANSLATION.actions.delete}`,
        icon: ApplicationIcons.DELETE,
        type: MenuItemType.ICON,
        color: 'secondary',
    },
    [MenuItemTemplates.CREATE]: {
        label: $localize`:@@actions.create:${DEFAULT_TRANSLATION.actions.create}`,
        tooltip: $localize`:@@actions.create:${DEFAULT_TRANSLATION.actions.create}`,
        icon: ApplicationIcons.CREATE,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.EDIT]: {
        label: $localize`:@@actions.edit:${DEFAULT_TRANSLATION.actions.edit}`,
        tooltip: $localize`:@@actions.edit:${DEFAULT_TRANSLATION.actions.edit}`,
        icon: ApplicationIcons.EDIT,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.SAVE]: {
        label: $localize`:@@actions.save:${DEFAULT_TRANSLATION.actions.save}`,
        tooltip: $localize`:@@actions.save:${DEFAULT_TRANSLATION.actions.save}`,
        icon: ApplicationIcons.SAVE,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.SEND]: {
        label: $localize`:@@actions.send:${DEFAULT_TRANSLATION.actions.send}`,
        tooltip: $localize`:@@actions.send:${DEFAULT_TRANSLATION.actions.send}`,
        icon: ApplicationIcons.SEND,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.IMPORT]: {
        label: $localize`:@@actions.import:${DEFAULT_TRANSLATION.actions.import}`,
        tooltip: $localize`:@@actions.import:${DEFAULT_TRANSLATION.actions.import}`,
        icon: ApplicationIcons.IMPORT,
        type: MenuItemType.DEFAULT,
        color: 'primary',
    },
    [MenuItemTemplates.COPY]: {
        label: $localize`:@@actions.copy:${DEFAULT_TRANSLATION.actions.copy}`,
        tooltip: $localize`:@@actions.copy:${DEFAULT_TRANSLATION.actions.copy}`,
        icon: ApplicationIcons.COPY,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.EXPORT]: {
        label: $localize`:@@actions.export:${DEFAULT_TRANSLATION.actions.export}`,
        tooltip: $localize`:@@actions.export:${DEFAULT_TRANSLATION.actions.export}`,
        icon: ApplicationIcons.EXPORT,
        type: MenuItemType.DEFAULT,
        color: 'primary',
    },
    [MenuItemTemplates.RETURN]: {
        label: $localize`:@@actions.return:${DEFAULT_TRANSLATION.actions.return}`,
        tooltip: $localize`:@@actions.return:${DEFAULT_TRANSLATION.actions.return}`,
        icon: ApplicationIcons.RETURN,
        type: MenuItemType.ICON,
        color: undefined,
    },
    [MenuItemTemplates.EDITOR]: {
        label: $localize`:@@actions.editor:${DEFAULT_TRANSLATION.actions.editor}`,
        tooltip: $localize`:@@actions.editor:${DEFAULT_TRANSLATION.actions.editor}`,
        icon: ApplicationIcons.EDITOR,
        type: MenuItemType.ICON,
        color: undefined,
    },
    [MenuItemTemplates.REFRESH]: {
        label: $localize`:@@actions.refresh:${DEFAULT_TRANSLATION.actions.refresh}`,
        tooltip: $localize`:@@actions.refresh:${DEFAULT_TRANSLATION.actions.refresh}`,
        icon: ApplicationIcons.REFRESH,
        type: MenuItemType.ICON,
        color: 'secondary',
    },
    [MenuItemTemplates.CANCEL]: {
        label: $localize`:@@actions.cancel:${DEFAULT_TRANSLATION.actions.cancel}`,
        tooltip: $localize`:@@actions.cancel:${DEFAULT_TRANSLATION.actions.cancel}`,
        icon: ApplicationIcons.CANCEL,
        type: MenuItemType.DEFAULT,
        color: 'secondary',
    },
    [MenuItemTemplates.CLOSE]: {
        label: $localize`:@@actions.close:${DEFAULT_TRANSLATION.actions.close}`,
        tooltip: $localize`:@@actions.close:${DEFAULT_TRANSLATION.actions.close}`,
        icon: ApplicationIcons.CANCEL,
        type: MenuItemType.DEFAULT,
    },
    [MenuItemTemplates.MENU]: {
        label: $localize`:@@actions.more:${DEFAULT_TRANSLATION.actions.more}`,
        tooltip: $localize`:@@actions.more:${DEFAULT_TRANSLATION.actions.more}`,
        icon: ApplicationIcons.MENU,
        type: MenuItemType.ICON,
    },
    [MenuItemTemplates.SEARCH]: {
        label: $localize`:@@actions.search:${DEFAULT_TRANSLATION.actions.search}`,
        tooltip: $localize`:@@actions.search:${DEFAULT_TRANSLATION.actions.search}`,
        icon: ApplicationIcons.SEARCH,
        type: MenuItemType.ICON,
    },
    [MenuItemTemplates.UP]: {
        type: MenuItemType.ROUNDED,
        text: true,
        label: '',
        tooltip: $localize`:@@actions.up:${DEFAULT_TRANSLATION.actions.up}`,
        icon: ApplicationIcons.UP,
        color: 'warn',
    },
    [MenuItemTemplates.DOWN]: {
        type: MenuItemType.ROUNDED,
        text: true,
        label: '',
        tooltip: $localize`:@@actions.down:${DEFAULT_TRANSLATION.actions.down}`,
        icon: ApplicationIcons.DOWN,
        color: 'warn',
    },
    [MenuItemTemplates.UPDOWN]: {
        type: MenuItemType.ROUNDED,
        text: true,
        label: '',
        tooltip: $localize`:@@actions.search:${DEFAULT_TRANSLATION.actions.reorder}`,
        icon: ApplicationIcons.UPDOWN,
        color: 'secondary',
    },
    [MenuItemTemplates.LOCK]: {
        type: MenuItemType.OUTLINED,
        label: '',
        tooltip: $localize`:@@actions.lock:${DEFAULT_TRANSLATION.actions.lock}`,
        icon: ApplicationIcons.LOCK,
        color: 'secondary',
    },
    [MenuItemTemplates.UNLOCK]: {
        type: MenuItemType.OUTLINED,
        label: '',
        tooltip: $localize`:@@actions.unlock:${DEFAULT_TRANSLATION.actions.unlock}`,
        icon: ApplicationIcons.UNLOCK,
        color: 'secondary',
    },
};

export enum PrimeNGMenuItemTemplates {
    CANCEL = 'CANCEL',
    EDIT = 'EDIT',
    REFRESH = 'REFRESH',
    DOWNLOAD = 'DOWNLOAD',
    CONFIRM = 'CONFIRM',
}

export const PRIMENG_MENU_ITEM_TEMPLATES: Record<
    PrimeNGMenuItemTemplates,
    PrimeNGMenuItem
> = {
    [PrimeNGMenuItemTemplates.DOWNLOAD]: {
        label: $localize`:@@actions.download:${DEFAULT_TRANSLATION.actions.download}`,
        tooltip: $localize`:@@actions.download:${DEFAULT_TRANSLATION.actions.download}`,
        icon: PrimeIcons.DOWNLOAD,
    },
    [PrimeNGMenuItemTemplates.EDIT]: {
        label: $localize`:@@actions.edit:${DEFAULT_TRANSLATION.actions.edit}`,
        tooltip: $localize`:@@actions.edit:${DEFAULT_TRANSLATION.actions.edit}`,
        icon: PrimeIcons.PENCIL,
    },
    [PrimeNGMenuItemTemplates.CANCEL]: {
        label: $localize`:@@actions.cancel:${DEFAULT_TRANSLATION.actions.cancel}`,
        tooltip: $localize`:@@actions.cancel:${DEFAULT_TRANSLATION.actions.cancel}`,
        icon: PrimeIcons.TRASH,
    },
    [PrimeNGMenuItemTemplates.REFRESH]: {
        label: $localize`:@@actions.refresh:${DEFAULT_TRANSLATION.actions.refresh}`,
        tooltip: $localize`:@@actions.refresh:${DEFAULT_TRANSLATION.actions.refresh}`,
        icon: PrimeIcons.REFRESH,
    },
    [PrimeNGMenuItemTemplates.CONFIRM]: {
        label: $localize`:@@actions.confirm:${DEFAULT_TRANSLATION.actions.confirm}`,
        tooltip: $localize`:@@actions.confirm:${DEFAULT_TRANSLATION.actions.confirm}`,
        icon: PrimeIcons.CHECK,
    },
};
