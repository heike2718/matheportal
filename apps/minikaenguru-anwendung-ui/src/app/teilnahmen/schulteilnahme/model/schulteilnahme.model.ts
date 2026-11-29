import { components } from '../../../generated/api-types';

export type Klasse = components['schemas']['Klasse'];
export type KlasseRequest = components['schemas']['KlasseRequest'];

export type Schulteilnahme = components['schemas']['Schulteilnahme'];

export type Person = components['schemas']['Person'];

export interface KlasseDialogData {
    readonly schulkuerzel: string;
    readonly name: string;
    readonly submitButtonLabel: string;
}

export interface KlasseDialogResult {
    readonly schulkuerzel: string;
    readonly name: string;
}
