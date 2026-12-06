import { AUTHORIZED_RESOURCE_LOAD_STATE } from '@matheportal/shared-model';
import { createFeature, createReducer, on } from '@ngrx/store';
import { userLoggedOut } from '@matheportal/auth-api';
import { mapErrorToAuthorizedResourceLoadState } from '@matheportal/shared-utils';
import {
    lehrpersonBerechtigungVerweigert,
    schuleAusgewaehlt,
} from '../../../../lehrperson/api/lehrperson-store.events';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { Klasse, Schulteilnahme } from '../../model/schulteilnahme.model';

const SCHULTEILNAHME_FEATURE_KEY = 'MKASchulteilnahme';

export interface SchulteilnahmeState {
    readonly teilnahmeLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly teilnahme: Schulteilnahme | undefined;
    readonly anmeldendePersonLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly klassen: Klasse[];
    readonly klassenLoadState: AUTHORIZED_RESOURCE_LOAD_STATE;
    readonly ausgewaehlteKlasse: Klasse | undefined;
}

export const initialSchulteilnahmeState: SchulteilnahmeState = {
    teilnahmeLoadState: 'not-loaded',
    teilnahme: undefined,
    anmeldendePersonLoadState: 'not-loaded',
    klassen: [],
    klassenLoadState: 'not-loaded',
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
            if (state.teilnahme == undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                if (state.klassenLoadState !== 'unauthorized') {
                    return { ...state, klassen: [], klassenLoadState: 'not-loaded' };
                }
            }
            if (state.klassenLoadState === 'forbidden' || state.klassenLoadState === 'unauthorized') {
                return state;
            }
            return { ...state, klassen: [], klassenLoadState: 'not-loaded' };
        }),
        on(SchulteilnahmeActions.klassenNeuLaden, (state, { schulkuerzel }) => {
            if (state.teilnahme == undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                if (state.klassenLoadState !== 'unauthorized') {
                    return { ...state, klassen: [], klassenLoadState: 'not-loaded' };
                }
            }
            return state;
        }),
        on(SchulteilnahmeActions.klassenGeladen, (state, { schulkuerzel, klassen }) => {
            if (state.teilnahme && state.teilnahme.schule.kuerzel === schulkuerzel) {
                return {
                    ...state,
                    klassen: klassen,
                    klassenLoadState: 'loaded',
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.klasseAusgewaehlt, (state, { klasse }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return {
                    ...state,
                    klassen: [],
                    klassenLoadState: 'not-loaded',
                };
            }

            if (state.klassenLoadState === 'forbidden' || state.klassenLoadState === 'unauthorized') {
                return state;
            }
            return {
                ...state,
                klassen: [],
                klassenLoadState: 'not-loaded',
            };
        }),
        on(SchulteilnahmeActions.klassenLadenFailed, (state, { schulkuerzel, error }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== schulkuerzel) {
                return state;
            }
            return {
                ...state,
                klassen: [],
                klassenLoadState: mapErrorToAuthorizedResourceLoadState(error, true),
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
                };
            }
            return state;
        }),
        on(SchulteilnahmeActions.klasseAusRouteErmittelt, (state, { klasse }) => {
            if (state.teilnahme === undefined || state.teilnahme.schule.kuerzel !== klasse.schulkuerzel) {
                return state;
            }
            return { ...state, ausgewaehlteKlasse: klasse };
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

            let neueAusgewaehlteKlasse: Klasse | undefined;
            if (state.ausgewaehlteKlasse && state.ausgewaehlteKlasse.uuid === klasse.uuid) {
                neueAusgewaehlteKlasse = klasse;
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

            let neueAusgewaehlteKlasse: Klasse | undefined;
            if (state.ausgewaehlteKlasse && state.ausgewaehlteKlasse.uuid === klasseId) {
                neueAusgewaehlteKlasse = undefined;
            } else {
                neueAusgewaehlteKlasse = state.ausgewaehlteKlasse;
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
                ausgewaehlteKlasse: undefined,
            };
        }),
        on(schuleAusgewaehlt, () => initialSchulteilnahmeState),
        on(lehrpersonBerechtigungVerweigert, () => initialSchulteilnahmeState),
        on(userLoggedOut, () => initialSchulteilnahmeState)
    ),
});
