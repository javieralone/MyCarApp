/**
 * Router link configuration constants
 * This file contains all router link strings used throughout the application
 */

export const CAMPAIGN_ROUTES = {
    generalInformation: 'general-information',
    files: 'files',
    steps: 'steps',
    stepsSummary: 'steps-summary',
} as const;

export const STEP_ROUTES = {
    generalInformation: 'general-information',
    substeps: 'substeps',
    connections: 'connections',
    tools: 'tools',
    parts: 'parts',
    riskAnalysisHs: 'risk-analysis-hs',
    riskAnalysisQuality: 'risk-analysis-quality',
    media: 'media',
    notes: 'notes',
} as const;

export const BASE_ROUTES = {
    projects: 'projects',
    campaigns: 'campaigns',
    administration: 'administration',
    brands: 'brands',
    tools : 'tools',
    toolsets: 'toolsets',
} as const;

// Type definitions for better TypeScript support
export type CampaignRoutes = typeof CAMPAIGN_ROUTES[keyof typeof CAMPAIGN_ROUTES];
export type StepRoutes = typeof STEP_ROUTES[keyof typeof STEP_ROUTES];
export type BaseRoutes = typeof BASE_ROUTES[keyof typeof BASE_ROUTES];

// Combined routes for validation
export const ALL_CAMPAIGN_ROUTES = Object.values(CAMPAIGN_ROUTES);
export const ALL_STEP_ROUTES = Object.values(STEP_ROUTES);
export const ALL_BASE_ROUTES = Object.values(BASE_ROUTES);
