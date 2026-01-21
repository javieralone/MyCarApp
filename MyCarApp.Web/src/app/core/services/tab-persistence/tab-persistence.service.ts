import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface TabState {
    campaignId?: string;
    stepId?: string;
    activeIndex: number;
    timestamp: number;
}

@Injectable({
    providedIn: 'root'
})
export class TabPersistenceService {
    private readonly storageKey = 'eApps_tab_states';
    private readonly maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    private tabStatesSubject = new BehaviorSubject<Map<string, TabState>>(new Map());
    public tabStates$ = this.tabStatesSubject.asObservable();

    constructor() {
        this.loadTabStatesFromStorage();
    }

    private loadTabStatesFromStorage(): void {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const parsedStates = JSON.parse(stored);
                const statesMap = new Map<string, TabState>();

                const now = Date.now();
                Object.entries(parsedStates).forEach(([key, state]: [string, any]) => {
                    if (now - state.timestamp < this.maxAge) {
                        statesMap.set(key, state as TabState);
                    }
                });

                this.tabStatesSubject.next(statesMap);
            }
        } catch (error) {
            console.warn('Failed to load tab states from storage:', error);
        }
    }

    private saveTabStatesToStorage(): void {
        try {
            const states = this.tabStatesSubject.value;
            const serializableStates: { [key: string]: TabState } = {};

            states.forEach((state, key) => {
                serializableStates[key] = state;
            });

            localStorage.setItem(this.storageKey, JSON.stringify(serializableStates));
        } catch (error) {
            console.warn('Failed to save tab states to storage:', error);
        }
    }

    private generateKey(campaignId?: string, stepId?: string): string {
        if (stepId && campaignId) {
            return `step_${campaignId}_${stepId}`;
        } else if (campaignId) {
            return `campaign_${campaignId}`;
        }
        return 'default';
    }

    saveTabState(campaignId: string | undefined, stepId: string | undefined, activeIndex: number): void {
        const key = this.generateKey(campaignId, stepId);
        const currentStates = this.tabStatesSubject.value;

        const newState: TabState = {
            campaignId,
            stepId,
            activeIndex,
            timestamp: Date.now()
        };

        currentStates.set(key, newState);
        this.tabStatesSubject.next(currentStates);
        this.saveTabStatesToStorage();
    }

    getTabState(campaignId?: string, stepId?: string): TabState | undefined {
        const key = this.generateKey(campaignId, stepId);
        return this.tabStatesSubject.value.get(key);
    }

    clearTabState(campaignId?: string, stepId?: string): void {
        const key = this.generateKey(campaignId, stepId);
        const currentStates = this.tabStatesSubject.value;
        currentStates.delete(key);
        this.tabStatesSubject.next(currentStates);
        this.saveTabStatesToStorage();
    }

    clearAllTabStates(): void {
        this.tabStatesSubject.next(new Map());
        localStorage.removeItem(this.storageKey);
    }

    getTabState$(campaignId?: string, stepId?: string): Observable<TabState | undefined> {
        return new Observable(observer => {
            const subscription = this.tabStates$.subscribe(states => {
                const key = this.generateKey(campaignId, stepId);
                observer.next(states.get(key));
            });

            return () => subscription.unsubscribe();
        });
    }
}

