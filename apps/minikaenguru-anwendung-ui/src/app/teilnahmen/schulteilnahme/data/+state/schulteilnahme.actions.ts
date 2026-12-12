import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Auswertungsart } from '../../../model/teilnahme.model';
import { Klasse, KlasseRequest, Schulteilnahme, Person, KlasseDetails } from '../../model/schulteilnahme.model';

export const SchulteilnahmeActions = createActionGroup({
    source: 'MKA Schulteilnahme',
    events: {
        ensureSchulteilnahmeGeladen: props<{ schulkuerzel: string }>(),
        schulteilnahmeLaden: props<{ schulkuerzel: string }>(),
        teilnahmeGeladen: props<{ teilnahme: Schulteilnahme }>(),
        teilnahmeLadenFailed: props<{ error: Error }>(),
        //
        schulteilnahmeAnmelden: props<{ schulkuerzel: string; auswertungsart: Auswertungsart }>(),
        teilnahmeAngemeldet: props<{ teilnahme: Schulteilnahme }>(),
        teilnahmeAnmeldenFailed: props<{ error: Error }>(),
        //
        auswertungsartWaehlen: emptyProps(),
        auswertungsartGewaehlt: props<{ auswertungsart: Auswertungsart }>(),
        auswertungsartAendern: props<{ neueAuswertungsart: Auswertungsart }>(),
        //
        ensureAnmeldendePersonGeladen: props<{ schulkuerzel: string }>(),
        anmeldendePersonLaden: props<{ schulkuerzel: string }>(),
        anmeldendePersonLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        anmeldendePersonGeladen: props<{ person: Person }>(),
        //
        ensureKlassenGeladen: props<{ schulkuerzel: string }>(),
        klassenLaden: props<{ schulkuerzel: string }>(),
        klassenGeladen: props<{ schulkuerzel: string; klassen: Klasse[] }>(),
        klassenLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        //
        klasseAusgewaehlt: props<{ klasse: Klasse }>(),
        //
        klasseDetailsLaden: props<{ klasse: Klasse }>(),
        klasseDetailsGeladen: props<{ klasseDetails: KlasseDetails }>(),
        klasseDetailsLadenFailed: props<{ klasse: Klasse; error: Error }>(),
        //
        klassenNeuLaden: props<{ schulkuerzel: string }>(),
        klassenNeuLadenFailed: props<{ schulkuerzel: string; error: Error }>(),
        //
        klasseAnlegenRequested: props<{ schulkuerzel: string }>(),
        klasseAnlegen: props<{ schulkuerzel: string; klasseRequest: KlasseRequest }>(),
        klasseAngelegt: props<{ klasse: Klasse }>(),
        klasseAnlegenFailed: props<{ schulkuerzel: string; error: Error }>(),
        //
        klasseAendernRequested: props<{ klasse: Klasse }>(),
        klasseAendern: props<{ schulkuerzel: string; klasseId: string; klasseRequest: KlasseRequest }>(),
        klasseGeaendert: props<{ klasse: Klasse }>(),
        klasseAendernFailed: props<{ schulkuerzel: string; error: Error }>(),
        //
        klasseLoeschenRequested: props<{ klasse: Klasse }>(),
        klasseLoeschen: props<{ schulkuerzel: string; klasseId: string }>(),
        klasseGeloescht: props<{ schulkuerzel: string; klasseId: string }>(),
        klasseLoeschenFailed: props<{ schulkuerzel: string; error: Error }>(),
        //
        alleKlassenLoeschenRequested: props<{ schulkuerzel: string }>(),
        alleKlassenLoeschen: props<{ schulkuerzel: string }>(),
        alleKlassenGeloescht: props<{ schulkuerzel: string }>(),
        alleKlassenLoeschenFailed: props<{ schulkuerzel: string; error: Error }>(),
    },
});
