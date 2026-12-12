import { AUTHORIZED_RESOURCE_LOAD_STATE } from '@matheportal/shared-model';
import { createFeature, createReducer, on } from '@ngrx/store';
import { userLoggedOut } from '@matheportal/auth-api';
import { mapErrorToAuthorizedResourceLoadState } from '@matheportal/shared-utils';
import {
    lehrpersonBerechtigungVerweigert,
    schuleAusgewaehlt,
} from '../../../../lehrperson/api/lehrperson-store.events';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { Klasse, KlasseDetails, Schulteilnahme } from '../../model/schulteilnahme.model';

const SCHULTEILNAHME_FEATURE_KEY = 'MKASchulteilnahme';

export interface SchulteilnahmeState {
    readonly teilnahmeLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly teilnahme: Schulteilnahme | undefined;
    readonly anmeldendePersonLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly klassen: Klasse[];
    readonly klassenLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly klasseDetailsLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly ausgewaehlteKlasse: KlasseDetails | undefined;
}

export const initialSchulteilnahmeState: SchulteilnahmeState = {
    teilnahmeLoadState: 'not-loaded',
    teilnahme: undefined,
    anmeldendePersonLoadState: 'not-loaded',
    klassen: [],
    klassenLoadState: 'not-loaded',
    klasseDetailsLoadState: 'not-loaded',
    ausgewaehlteKlasse: undefined,
};

export const schulteilnahmeFeature = createFeature({
    name: SCHULTEILNAHME_FEATURE_KEY,
    reducer: createReducer<SchulteilnahmeState>(
        initialSchulteilnahmeState,
        on(SchulteilnahmeActions.schulteilnahmeLaden, (state, { schulkuerzel }) => {
            return (state.teilnahmeLoadState === 'loaded' && state.teilnahme?.schule.kuerzel !== schulkuerzel) ||
                state.teilnahmeLoadState === 'technical-error'
                ? initialSchulteilnahmeState
                : state;
        }),
        on(
            SchulteilnahmeActions.teilnahmeGeladen,
            SchulteilnahmeActions.teilnahmeAngemeldet,
            (state, { teilnahme }) => ({
                ...state,
                teilnahme,
                teilnahmeLoadState: 'loaded',
            })
        ),
        on(SchulteilnahmeActions.teilnahmeLadenFailed, (state, { error }) => ({
            ...state,
            teilnahme: undefined,
            teilnahmeLoadState: mapErrorToAuthorizedResourceLoadState(error, true),
            anmeldendePersonLoadState: 'not-loaded',
            klassen: [],
            klassenLoadState: 'not-loaded',
            klasseDetailsLoadState: 'not-loaded',
            ausgewaehlteKlasse: undefined,
        })),
        on(SchulteilnahmeActions.anmeldendePersonGeladen, (state, { person }) => {
            if (state.teilnahme && state.teilnahme.schule.kuerzel === person.schulkuerzel) {
                return {
                    ...state,
                    teilnahme: { ...state.teilnahme, angemeldetDurch: person },
                    anmeldendePersonLoadState: 'loaded',
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.anmeldendePersonLadenFailed, (state, { schulkuerzel, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }
            const neueTeilnahme = !state.teilnahme ? undefined : { ...state.teilnahme, angemeldetDurch: undefined };

            return {
                ...state,
                teilnahme: neueTeilnahme,
                anmeldendePersonLoadState: mapErrorToAuthorizedResourceLoadState(error, true),
            };
        }),
        on(SchulteilnahmeActions.klassenLaden, (state, { schulkuerzel }) => {
            // wird durch den schulteilnahmeGuard ausgelöst (also direkteinstieg oder navigationseffect)
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return {
                    ...state,
                    klassen: [],
                    klassenLoadState: 'not-loaded',
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                };
            }

            if (state.klassenLoadState === 'forbidden' || state.klassenLoadState === 'unauthorized') {
                return state;
            }

            return {
                ...state,
                klassen: [],
                klassenLoadState: 'not-loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };
        }),
        on(SchulteilnahmeActions.klassenNeuLaden, (state, { schulkuerzel }) => {
            // wird durch eine User-Action ausgelöst.
            // damit die Maske nicht flackert, wird der state nur zurückgesetzt, wenn teilnahme und schule nicht zueinander passen.
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return {
                    ...state,
                    klassen: [],
                    klassenLoadState: 'not-loaded',
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.klassenGeladen, (state, { schulkuerzel, klassen }) => {
            if (state.teilnahme && state.teilnahme.schule.kuerzel === schulkuerzel) {
                return {
                    ...state,
                    klassen: klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.klassenLadenFailed, (state, { schulkuerzel, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }
            return {
                ...state,
                klassen: [],
                klassenLoadState: mapErrorToAuthorizedResourceLoadState(error, true),
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };
        }),
        on(SchulteilnahmeActions.klassenNeuLadenFailed, (state, { schulkuerzel, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }
            const neuerLoadState = mapErrorToAuthorizedResourceLoadState(error, true);
            if (neuerLoadState === 'forbidden' || neuerLoadState === 'unauthorized') {
                return {
                    ...state,
                    klassen: [],
                    klassenLoadState: neuerLoadState,
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.klasseDetailsLaden, (state, { klasse }) => {
            // wird durch den klasseGuard ausgelöst (also direkteinstieg oder navigationseffect)
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return { ...state, klasseDetailsLoadState: 'not-loaded', ausgewaehlteKlasse: undefined };
            }
            // es gibt keine Berechtigung auf Klassenebene => gleiche Schule - gleiche Berechtigung für jede Klasse
            if (state.klasseDetailsLoadState === 'forbidden' || state.klasseDetailsLoadState === 'unauthorized') {
                return state;
            }
            return { ...state, klasseDetailsLoadState: 'not-loaded', ausgewaehlteKlasse: undefined };
        }),
        on(SchulteilnahmeActions.klasseDetailsGeladen, (state, { klasseDetails }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasseDetails.schulkuerzel) {
                return state;
            }
            return { ...state, klasseDetailsLoadState: 'loaded', ausgewaehlteKlasse: klasseDetails };
        }),
        on(SchulteilnahmeActions.klasseDetailsLadenFailed, (state, { klasse, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return state;
            }
            // wenn es die gleiche Schule ist, sollen die Daten der ausgewählten Klasse aus der Klassenliste angezeigt werden
            return {
                ...state,
                klasseDetailsLoadState: mapErrorToAuthorizedResourceLoadState(error, true),
                ausgewaehlteKlasse: {
                    uuid: klasse.uuid,
                    name: klasse.name,
                    schulkuerzel: klasse.schulkuerzel,
                    version: klasse.version,
                    kinder: [],
                },
            };
        }),
        on(SchulteilnahmeActions.klasseAngelegt, (state, { klasse }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return state;
            }
            return {
                ...state,
                teilnahme: { ...state.teilnahme, anzahlKlassen: state.teilnahme.anzahlKlassen + 1 },
                klassen: [...state.klassen, klasse],
            };
        }),
        on(SchulteilnahmeActions.klasseGeaendert, (state, { klasse }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return state;
            }
            const klassen: Klasse[] = state.klassen.map(kl => (kl.uuid !== klasse.uuid ? kl : klasse));

            let neueAusgewaehlteKlasse: KlasseDetails | undefined;
            if (state.ausgewaehlteKlasse && state.ausgewaehlteKlasse.uuid === klasse.uuid) {
                neueAusgewaehlteKlasse = { ...state.ausgewaehlteKlasse, name: klasse.name };
            } else {
                neueAusgewaehlteKlasse = state.ausgewaehlteKlasse;
            }
            return {
                ...state,
                teilnahme: { ...state.teilnahme },
                klassen,
                ausgewaehlteKlasse: neueAusgewaehlteKlasse,
            };
        }),
        on(SchulteilnahmeActions.klasseGeloescht, (state, { schulkuerzel, klasseId }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }

            const klassen: Klasse[] = state.klassen.filter(kl => kl.uuid !== klasseId);

            let anzahlKinder = 0;
            let anzahlLoesungszettel = 0;
            klassen.forEach(klasse => {
                anzahlKinder += klasse.anzahlKinder;
                anzahlLoesungszettel += klasse.anzahlLoesungszettel;
            });

            let neueAusgewaehlteKlasse = state.ausgewaehlteKlasse;
            let neuerKlasseDetailsLoadState = state.klasseDetailsLoadState;
            if (state.ausgewaehlteKlasse && state.ausgewaehlteKlasse.uuid === klasseId) {
                neuerKlasseDetailsLoadState = 'not-loaded';
                neueAusgewaehlteKlasse = undefined;
            }

            return {
                ...state,
                teilnahme: {
                    ...state.teilnahme,
                    anzahlKlassen: state.teilnahme?.anzahlKlassen - 1,
                    anzahlKinder,
                    anzahlLoesungszettel,
                },
                klassen,
                klasseDetailsLoadState: neuerKlasseDetailsLoadState,
                ausgewaehlteKlasse: neueAusgewaehlteKlasse,
            };
        }),
        on(SchulteilnahmeActions.alleKlassenGeloescht, (state, { schulkuerzel }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }
            return {
                ...state,
                teilnahme: {
                    ...state.teilnahme,
                    anzahlKlassen: 0,
                    anzahlKinder: 0,
                    anzahlLoesungszettel: 0,
                },
                klassen: [],
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };
        }),
        on(SchulteilnahmeActions.klasseDetailsLadenFailed, (state, { klasse, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel != klasse.schulkuerzel) {
                return state;
            }
            const neuerLoadState = mapErrorToAuthorizedResourceLoadState(error, true);
            return {
                ...state,
                klasseDetailsLoadState: neuerLoadState,
                ausgewaehlteKlasse: undefined,
            };
        }),
        on(schuleAusgewaehlt, () => initialSchulteilnahmeState),
        on(lehrpersonBerechtigungVerweigert, () => initialSchulteilnahmeState),
        on(userLoggedOut, () => initialSchulteilnahmeState)
    ),
});
