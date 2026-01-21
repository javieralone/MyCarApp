import { Routes } from '@angular/router';

export const ADMINISTRATION_ROUTES: Routes = [
    {
        path: '',
        redirectTo: '/projects',
        pathMatch: 'full',
    },
    {
        path: 'brands',
        data: {
            breadcrumb: 'Brands',
        },
        children: [
            {
                path: 'brands',
                redirectTo: 'brands',
                pathMatch: 'full',
            },
            {
                path: '',
                data: {
                    breadcrumb: 'brands',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/brands-and-models/brand-collection/brand-collection.component'
                    ).then((c) => c.BrandCollectionComponent),
            },
            {
                path: 'brand',
                data: {
                    breadcrumb: 'brand',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/brands-and-models/brand-resource/brand-resource.component'
                    ).then((c) => c.BrandResourceComponent),
            },
            {
                path: ':id',
                data: {
                    breadcrumb: ':id',
                    entityType: 'brand',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/brands-and-models/brand-resource/brand-resource.component'
                    ).then((c) => c.BrandResourceComponent),
            },
        ],
    },
    {
        path: 'tools',
        data: {
            breadcrumb: 'Tools',
        },
        children: [
            {
                path: '',
                data: {
                    breadcrumb: 'tools',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/tools/tool-collection/tool-collection.component'
                    ).then((c) => c.ToolCollectionComponent),
            },
        ],
    },
    {
        path: 'toolsets',
        data: {
            breadcrumb: 'Toolsets',
        },
        children: [
            {
                path: '',
                data: {
                    breadcrumb: 'toolsets',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/toolsets/toolset-collection/toolset-collection.component'
                    ).then((c) => c.ToolsetCollectionComponent),
            },
            {
                path: 'toolset',
                data: {
                    breadcrumb: 'toolset',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/toolsets/toolset-resource/toolset-resource.component'
                    ).then((c) => c.ToolsetResourceComponent),
            },
            {
                path: ':id',
                data: {
                    breadcrumb: ':id',
                    entityType: 'toolset',
                },
                loadComponent: () =>
                    import(
                        '@app/modules/administration/components/toolsets/toolset-resource/toolset-resource.component'
                    ).then((c) => c.ToolsetResourceComponent),
            },
        ],
    },
];
