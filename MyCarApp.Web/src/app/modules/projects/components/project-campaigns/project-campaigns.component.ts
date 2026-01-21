import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Params } from '@angular/router';
import { CampaignCollectionComponent } from '@app/modules/campaigns/components/campaign-collection/campaign-collection.component';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { UserService } from '@app/modules/users/services/user.service';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { ProjectInformationComponent } from '@app/modules/projects/components/project-information/project-information.component';

@Component({
    selector: 'rework-project-campaigns',
    standalone: true,
    imports: [
        CommonModule,
        ContentWrapperComponent,
        CommonModule,
        CampaignCollectionComponent,
       ProjectInformationComponent

    ],
    templateUrl: './project-campaigns.component.html',
    styleUrl: './project-campaigns.component.scss',
})
export class ProjectCampaignsComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    currentUser$!: Observable<UserUpdate | undefined>;

    private destroy$: Subject<boolean> = new Subject<boolean>();
    projectId!: string;

    constructor(
        private userService: UserService,
        private projectService: ProjectService,
        private route: ActivatedRoute,
    ) {
        this.currentUser$ = this.userService.currentUser$;

        this.route.params
            .pipe(takeUntil(this.destroy$))
            .subscribe((params: Params) => {
                this.projectId = params['id'];
                this.projectService._currentProjectId$.next(this.projectId);
            });
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
