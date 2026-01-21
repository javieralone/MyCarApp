import { PrimeIcons } from 'primeng/api';

export enum ApplicationIcons {
    SETTINGS = 'SETTINGS',
    Config = 'Config',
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
    MENU = 'MENU',
    HOME = 'HOME',
    CHECKLIST = 'CHECKLIST',
    LIST = 'LIST',
    INFORMATION = 'INFORMATION',
    SEND = 'SEND',
    CHECK = 'CHECK',
    SEARCH = 'SEARCH',
    LEFT = 'LEFT',
    RIGHT = 'RIGHT',
    Flag = 'Flag',
    LogOut = 'LogOut',
    DASHBOARD = 'DASHBOARD',
    EDITOR = 'EDITOR',
    UP = 'UP',
    DOWN = 'DOWN',
    UPDOWN = 'UPDOWN',
    LOCK = 'LOCK',
    UNLOCK = 'UNLOCK',
    WRENCH = 'WRENCH',
    HAMMER = 'HAMMER',
    CAR = 'CAR',
}
export const ICON_GROUPS_CONFIG: IconGroup[] = [
    {
        key: ApplicationIcons.SETTINGS,
        name: PrimeIcons.COG,
    },
    {
        key: ApplicationIcons.Config,
        name: PrimeIcons.WRENCH,
    },
    {
        key: ApplicationIcons.VIEW,
        name: PrimeIcons.EYE,
    },
    {
        key: ApplicationIcons.DELETE,
        name: PrimeIcons.TRASH,
    },
    {
        key: ApplicationIcons.CREATE,
        name: PrimeIcons.PLUS,
    },
    {
        key: ApplicationIcons.EDIT,
        name: PrimeIcons.PENCIL,
    },
    {
        key: ApplicationIcons.SAVE,
        name: PrimeIcons.SAVE,
    },
    {
        key: ApplicationIcons.SEND,
        name: PrimeIcons.SEND,
    },
    {
        key: ApplicationIcons.IMPORT,
        name: PrimeIcons.FILE_IMPORT,
    },
    {
        key: ApplicationIcons.EXPORT,
        name: PrimeIcons.FILE_EXPORT,
    },
    {
        key: ApplicationIcons.COPY,
        name: PrimeIcons.COPY,
    },
    {
        key: ApplicationIcons.REFRESH,
        name: PrimeIcons.REFRESH,
    },
    {
        key: ApplicationIcons.RETURN,
        name: PrimeIcons.ARROW_CIRCLE_LEFT,
    },
    {
        key: ApplicationIcons.EDITOR,
        name: PrimeIcons.FILE_EDIT,
    },
    {
        key: ApplicationIcons.DOWNLOAD,
        name: PrimeIcons.DOWNLOAD,
    },
    {
        key: ApplicationIcons.CANCEL,
        name: PrimeIcons.TIMES,
    },
    {
        key: ApplicationIcons.MENU,
        name: PrimeIcons.ELLIPSIS_V,
    },
    {
        key: ApplicationIcons.HOME,
        name: PrimeIcons.HOME,
    },
    {
        key: ApplicationIcons.LIST,
        name: PrimeIcons.LIST,
    },
    {
        key: ApplicationIcons.CHECKLIST,
        name: PrimeIcons.CHECK_SQUARE,
    },
    {
        key: ApplicationIcons.INFORMATION,
        name: PrimeIcons.INFO_CIRCLE,
    },
    {
        key: ApplicationIcons.SEARCH,
        name: PrimeIcons.SEARCH,
    },
    {
        key: ApplicationIcons.LEFT,
        name: PrimeIcons.ARROW_LEFT,
    },
    {
        key: ApplicationIcons.RIGHT,
        name: PrimeIcons.ARROW_RIGHT,
    },
    {
        key: ApplicationIcons.Flag,
        name: PrimeIcons.FLAG,
    },
    {
        key: ApplicationIcons.LogOut,
        name: PrimeIcons.POWER_OFF,
    },
    {
        key: ApplicationIcons.DASHBOARD,
        name: PrimeIcons.CHART_BAR,
    },
    {
        key: ApplicationIcons.UP,
        name: PrimeIcons.ARROW_UP,
    },
    {
        key: ApplicationIcons.DOWN,
        name: PrimeIcons.ARROW_DOWN,
    },
    {
        key: ApplicationIcons.UPDOWN,
        name: PrimeIcons.ARROWS_V,
    },
    {
        key: ApplicationIcons.LOCK,
        name: PrimeIcons.LOCK,
    },
    {
        key: ApplicationIcons.UNLOCK,
        name: PrimeIcons.UNLOCK,
    },
    {
        key: ApplicationIcons.WRENCH,
        name: PrimeIcons.WRENCH,
    },
    {
        key: ApplicationIcons.HAMMER,
        name: PrimeIcons.HAMMER,
    },
    {
        key: ApplicationIcons.CAR,
        name: PrimeIcons.CAR,
    },
];

export class IconGroup {
    key: string | undefined;
    name: string | undefined;
    new?: boolean;
}
