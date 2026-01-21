import { BaseService } from '@app/core/services/base/service-base';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Injectable, Injector } from '@angular/core';
import { Project } from '@app/modules/projects/models/project.model';

@Injectable({
    providedIn: 'root',
})
export class ProjectService extends BaseService<Project, Project, Project> {
    public _currentProjectId$: BehaviorSubject<string | undefined> =
        new BehaviorSubject<string | undefined>(undefined);

    get currentProjectId$(): Observable<string | undefined> {
        return this._currentProjectId$.asObservable();
    }
    get currentProjectId(): string | undefined {
        return this._currentProjectId$.value;
    }
    get project(): Project | undefined {
        return this._project$.getValue();
    }

    _project$ = new BehaviorSubject<Project | undefined>(undefined);

    constructor(injector: Injector) {
        super(injector, {
            name: 'Project',
            path: '/Projects',
            entityType: 'project',
            labels: {
                none: 'Project',
                singular: 'Project',
                plural: 'Projects',
            },
        });
    }

    selectProject(proj: Project) {
        this._project$.next(proj);
    }

    getProject(id: string): Observable<Project> {
        return this.getById(id).pipe(
            tap((result) => this._project$.next(result)),
        );
    }
}
