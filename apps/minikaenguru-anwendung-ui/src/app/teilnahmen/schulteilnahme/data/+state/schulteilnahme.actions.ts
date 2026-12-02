import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Auswertungsart } from '../../../model/teilnahme.model';
import { Klasse, KlasseRequest, Schulteilnahme, Person } from '../../model/schulteilnahme.model';

export const SchulteilnahmeActions = createActionGroup({
    source: 'MKA Schulteilnahme',
    events: {
        ensureSchulteilnahmeGeladen: props<{ schulkuerzel: string }>(),
        schulteilnahmeLaden: props<{ schulkuerzel: string }>(),
        teilnahmeGeladen: props<{ teilnahme: Schulteilnahme }>(),
        teilnahmeLadenFailed: props<{ error: Error }>(),
        schulteilnahmeAnmelden: props<{ schulkuerzel: string; auswertungsart: Auswertungsart }>(),
        teilnahmeAngemeldet: props<{ teilnahme: Schulteilnahme }>(),
        teilnahmeAnmeldenFailed: props<{ error: Error }>(),
        auswertungsartWaehlen: emptyProps(),
        auswertungsartGewaehlt: props<{ auswertungsart: Auswertungsart }>(),
        auswertungsartAendern: props<{ neueAuswertungsart: Auswertungsart }>(),
        ensureAnmeldendePersonGeladen: props<{ schulkuerzel: string }>(),
        anmeldendePersonLaden: props<{ schulkuerzel: string }>(),
        anmeldendePersonLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        anmeldendePersonGeladen: props<{ person: Person }>(),
        ensureKlassenGeladen: props<{ schulkuerzel: string }>(),
        klassenLaden: props<{ schulkuerzel: string }>(),
        klassenGeladen: props<{ schulkuerzel: string; klassen: Klasse[] }>(),
        klassenLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        klasseAusgewaehlt: props<{ klasse: Klasse }>(),
        klassenNeuLaden: props<{ schulkuerzel: string }>(),
        klassenNeuLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        klasseAusRouteErmittelt: props<{ klasse: Klasse }>(),
        klasseAnlegenRequested: props<{ schulkuerzel: string }>(),
        klasseAnlegen: props<{ schulkuerzel: string; klasseRequest: KlasseRequest }>(),
        klasseAngelegt: props<{ klasse: Klasse }>(),
        klasseAnlegenFailed: props<{ schulkuerzel: string; error: Error }>(),
        klasseAendernRequested: props<{ klasse: Klasse }>(),
        klasseAendern: props<{ schulkuerzel: string; klasseId: string; klasseRequest: KlasseRequest }>(),
        klasseGeaendert: props<{ klasse: Klasse }>(),
        klasseAendernFailed: props<{ schulkuerzel: string; error: Error }>(),
    },
});
