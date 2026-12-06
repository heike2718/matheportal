import { InjectionToken } from '@angular/core';

export interface ConfirmDialogData {
    readonly question: string;
}

export interface ConfirmDialogOutcome {
    readonly confirmed: boolean;
}

export interface BrandingContext {
    readonly context: string;
}

export const BRANDING_CONTEXT = new InjectionToken<BrandingContext>('branding-context');
