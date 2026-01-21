import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { Subject, takeUntil } from 'rxjs';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';

@Component({
    selector: 'rework-step-notes',
    standalone: true,
    imports: [
        CommonModule,
        MenuComponent,
        TextInputComponent,
        ReactiveFormsModule,
    ],
    templateUrl: './step-notes.component.html',
    styleUrl: './step-notes.component.scss',
})
export class StepNotesComponent implements OnDestroy {
    @Input() set step(value: Step) {
        this._step = value;
        if (this.step?.isCampaignLocked) {
            this.notesFc.disable();
        }
    }
    get step(): Step {
        return this._step;
    }

    defaultTranslation = DEFAULT_TRANSLATION;
    notesFc: FormControl = new FormControl({ value: '', disabled: false });
    private _step!: Step;
    public get canSave(): boolean {
        return this.notesFc.valid && this.notesFc.dirty;
    }
    textInputTemplates: typeof TextInputTemplates = TextInputTemplates;
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.saveNotes(),
            disabled: () => !this.canSave,
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(private stepService: StepService) {
        this.stepService.currentStepId$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.getNotesByStepId();
            });
    }

    getNotesByStepId() {
        this.stepService
            .getStepNotes()
            .pipe(takeUntil(this.destroy$))
            .subscribe((notes) => {
                this.notesFc.setValue(notes.notes);
            });
    }

    saveNotes(): void {
        const notes = this.notesFc.value;
        if (notes) {
            this.stepService
                .updateStepNotes(notes)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {});
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
