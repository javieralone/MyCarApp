import { BrandService } from '@app/modules/administration/services/brands-and-models/brand.service';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { ModelCollectionComponent } from '@app/modules/administration/components/brands-and-models/model-collection/model-collection.component';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { ModelService } from '@app/modules/administration/services/brands-and-models/model.service';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { Subject } from 'rxjs/internal/Subject';
import { Brand } from '@app/modules/administration/models/brands-and-models/brand.model';

@Component({
    selector: 'rework-brand-resource',
    standalone: true,
    imports: [
        ContentWrapperComponent,
        ReactiveFormsModule,
        MenuComponent,
        TextInputComponent,
        ModelCollectionComponent,
    ],
    templateUrl: './brand-resource.component.html',
    styleUrl: './brand-resource.component.scss',
})
export class BrandResourceComponent {
    get canSaveModel(): boolean {
        return (
            this.brandId !== undefined &&
            this.modelNameFc.valid &&
            this.modelNameFc.dirty
        );
    }
    get canSaveBrand(): boolean {
        return (
            this.brandNameFc.valid &&
            this.brandNameFc.dirty &&
            (this.brandId !== undefined
                ? this.brandNameFc.value.trim() !== this.brand.name
                : true)
        );
    }
    brandNameFc: FormControl = new FormControl('', Validators.required);
    modelNameFc: FormControl = new FormControl(
        { value: '', disabled: true },
        Validators.required,
    );
    defaultTranslation = DEFAULT_TRANSLATION;
    brand!: Brand;
    brandId!: string;
    refreshModelsTable = false;
    brandMenuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.saveBrand(),
            disabled: () => !this.canSaveBrand,
        },
    ];

    modelMenuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.saveModel(),
            disabled: () => !this.canSaveModel,
        },
    ];

    private destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        private brandService: BrandService,
        private modelService: ModelService,
        private route: ActivatedRoute,
        private router: Router,
    ) {
        this.route.params
            .pipe(takeUntil(this.destroy$))
            .subscribe((params: Params) => {
                this.brandId = params['id'];
                this.brandService._currentBrandId$.next(this.brandId);
                if (this.brandId) {
                    this.loadBrandDetails(this.brandId);
                    this.modelNameFc.enable();
                }
            });
    }
    private loadBrandDetails(brandId: string): void {
        this.brandService.getBrand(brandId).subscribe((brand) => {
            if (brand) {
                this.brand = brand;
                this.brandNameFc.setValue(brand.name);
            }
        });
    }

    saveBrand() {
        if (this.brandNameFc.valid) {
            if (this.brandId) {
                this.brandService
                    .update({ name: this.brandNameFc.value }, this.brandId)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {});
                return;
            }
            this.brandService
                .create({ name: this.brandNameFc.value })
                .pipe(takeUntil(this.destroy$))
                .subscribe((res: any) => {
                    this.brandId = res.id;
                    this.router.navigate(['/administration/brands', res.id]);
                });
        }
    }

    saveModel() {
        if (this.modelNameFc.valid) {
            if (this.brandId) {
                this.modelService
                    .create({ name: this.modelNameFc.value })
                    .pipe(takeUntil(this.destroy$))
                    .subscribe((res: any) => {
                        if (res) {
                            this.modelNameFc.reset();
                            this.triggerTableRefresh();
                        }
                    });
                return;
            }
        }
    }

    private triggerTableRefresh(): void {
        this.refreshModelsTable = true;
        // Reset the flag after the next change detection cycle
        setTimeout(() => {
            this.refreshModelsTable = false;
        }, 0);
    }
}
