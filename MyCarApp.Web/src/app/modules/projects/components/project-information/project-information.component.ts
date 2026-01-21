import { ActivatedRoute, Params } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Project } from '@app/modules/projects/models/project.model';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { Subject, filter, switchMap, takeUntil } from 'rxjs';
import { TextInputComponent } from '@shared/components/text-input/text-input.component';

@Component({
    selector: 'rework-project-information',
    standalone: true,
    imports: [TextInputComponent, ReactiveFormsModule],
    templateUrl: './project-information.component.html',
    styleUrl: './project-information.component.scss',
})
export class ProjectInformationComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    form: FormGroup = this.fb.group({
        projectNumber: [{ value: null, disabled: true }],
        projectTitle: [{ value: null, disabled: true }],
        customerName: [{ value: null, disabled: true }],
    });

    defaultTranslation = DEFAULT_TRANSLATION;
    project?: Project;

    get f(): FormGroup['controls'] {
        return this.form.controls;
    }

    constructor(
        public projectService: ProjectService,
        private fb: FormBuilder,
        private route: ActivatedRoute,
    ) {}

    ngOnInit(): void {
        this.route.params
            .pipe(
                filter((params: Params) => !!params['id']),
                switchMap((params: Params) =>
                    this.projectService.getProject(params['id']),
                ),
                takeUntil(this.destroy$),
            )
            .subscribe((proj: Project) => {
                this.project = proj;
                this.initializeForm();
            });
    }

    private initializeForm(): void {
        this.form.patchValue({
            projectNumber: this.project?.projectNumber,
            projectTitle: this.project?.projectTitle,
            customerName: this.project?.customerName,
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
