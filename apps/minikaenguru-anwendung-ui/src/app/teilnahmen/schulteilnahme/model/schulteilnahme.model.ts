import { components } from '../../../generated/api-types';

export type Klasse = components['schemas']['Klasse'];
export type KlasseDetails = components['schemas']['KlasseDetails'];

export type KlasseRequest = components['schemas']['KlasseRequest'];

export type Schulteilnahme = components['schemas']['Schulteilnahme'];

export type Person = components['schemas']['Person'];

export interface KlasseDialogData {
    readonly schulkuerzel: string;
    readonly name: string;
    readonly submitButtonLabel: string;
    readonly version: number;
}

export interface KlasseDialogResult {
    readonly schulkuerzel: string;
    readonly name: string;
    readonly version: number;
}

export type Klassenstufe = components['schemas']['Klassenstufe'];
export type Sprache = components['schemas']['Sprache'];
export type Schulkind = components['schemas']['Schulkind'];
