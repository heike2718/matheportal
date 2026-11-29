import { Action } from '@ngrx/store';
import { Ort, Schule } from '../../../core/model/schulkatalog.model';
import { initialSchulenState, schulenFeature, SchulenState } from './schule.reducer';
import { SchuleActions } from './schule.actions';
import { HttpErrorResponse } from '@angular/common/http';
import { userLoggedOut } from '@matheportal/auth-api';
import { lehrpersonBerechtigungVerweigert } from '../../../lehrperson/api/lehrperson-store.events';
import { SchuleWettbewerbskontext, Schulkollegium } from '../../model/schule.model';
import { ANMELDESTATUS } from '../../../core/model/wettbewerbskontext.model';
import { DURCHFUEHRUNGSART } from '../../../core/wettbewerbsdurchfuehrende/model/wettbewerbsdurchfuehrende.model';
import { schulteilnahmeAngemeldet } from '../../../teilnahmen/schulteilnahme/api/schulteilnahme-store.events';
import { Schulteilnahme } from '../../../teilnahmen/schulteilnahme/model/schulteilnahme.model';

describe('schulenReducer', () => {
    const orte: Ort[] = [
        {
            kuerzel: 'ORT-1',
            name: 'erster Ort',
            land: {
                kuerzel: 'DE-BY',
                name: 'Bayern',
                anzahlOrte: 19,
            },
            anzahlSchulen: 10,
        },
        {
            kuerzel: 'ORT-2',
            name: 'zweiter Ort',
            land: {
                kuerzel: 'DE-HE',
                name: 'Hessen',
                anzahlOrte: 8,
            },
            anzahlSchulen: 5,
        },
    ];

    const schulen: Schule[] = [
        {
            ort: orte[1],
            kuerzel: 'SCHULE-1',
            name: 'Neuhofschule',
        },
        {
            ort: orte[1],
            kuerzel: 'SCHULE-2',
            name: 'Albert-Einstein-Schule',
        },
    ];

    const wettbewerbskontext: SchuleWettbewerbskontext = {
        schule: schulen[0],
        anmeldestatus: ANMELDESTATUS.moeglich,
        kollegen: [{ schulkuerzel: 'SCHULE-1', fullName: 'Anna Johanna' }],
        teilnahmerefs: [],
        vertragDSGVOVorhanden: true,
    };

    const unauthorizedErrorResponse: HttpErrorResponse = new HttpErrorResponse({
        status: 401,
        statusText: 'unauthorized',
        error: 'boom',
        url: '/schulen/',
    });

    const forbiddenErrorResponse: HttpErrorResponse = new HttpErrorResponse({
        status: 403,
        statusText: 'forbidden',
        error: 'boom',
        url: '/schulen/',
    });

    const technicalErrorResponse: HttpErrorResponse = new HttpErrorResponse({
        status: 500,
        statusText: 'Internal Server Error',
        error: 'boom',
        url: '/schulen/',
    });

    describe('sanity checks', () => {
        const unknownAction = { type: 'unknownAction' } as Action;

        it('should return the initial state, when unknown action and undefined state', () => {
            const state = schulenFeature.reducer(undefined, unknownAction);
            expect(state).toBe(initialSchulenState);
        });
        it('should return the previous state, when unknown action and defined state', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'not-loaded',
                schulkollegiumLoadState: 'not-loaded',
            };
            const state = schulenFeature.reducer(previousState, unknownAction);
            expect(state).toBe(previousState);
        });
    });

    describe('wettbewerbskontextLaden', () => {
        it.each(['loaded', 'technical-error', 'forbidden'] as const)(
            'should reset wettbewerbskontext and schulkollegium when kontexts loadState is %s',
            loadState => {
                const previousState: SchulenState = {
                    wettbewerbskontext: {
                        ...wettbewerbskontext,
                        kollegen: [{ schulkuerzel: 'Z7654321', fullName: 'Lisa Müller' }],
                    },
                    wettbewerbskontextLoadState: loadState,
                    schulkollegiumLoadState: 'loaded',
                };

                const state = schulenFeature.reducer(
                    previousState,
                    SchuleActions.wettbewerbskontextLaden({ schulkuerzel: 'Z7654321' })
                );

                expect(state).toEqual({
                    wettbewerbskontext: undefined,
                    wettbewerbskontextLoadState: 'not-loaded',
                    schulkollegiumLoadState: 'not-loaded',
                });
            }
        );

        it.each(['not-loaded', 'unauthorized'] as const)(
            'should return the prevous state when kontexts loadState is %s',
            loadState => {
                const previousState: SchulenState = {
                    wettbewerbskontext: {
                        ...wettbewerbskontext,
                        kollegen: [{ schulkuerzel: 'Z7654321', fullName: 'Lisa Müller' }],
                    },
                    wettbewerbskontextLoadState: loadState,
                    schulkollegiumLoadState: 'loaded',
                };

                const state = schulenFeature.reducer(
                    previousState,
                    SchuleActions.wettbewerbskontextLaden({ schulkuerzel: 'Z7654321' })
                );

                expect(state).toEqual({
                    wettbewerbskontext: {
                        ...wettbewerbskontext,
                        kollegen: [{ schulkuerzel: 'Z7654321', fullName: 'Lisa Müller' }],
                    },
                    wettbewerbskontextLoadState: loadState,
                    schulkollegiumLoadState: 'loaded',
                });
            }
        );
    });

    describe('wettbewerbskontext tests', () => {
        const previousState: SchulenState = {
            ...initialSchulenState,
        };

        it('should set the wettbewerbskontext', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.wettbewerbskontextGeladen({ wettbewerbskontext })
            );

            expect(state).toEqual({
                wettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
        it('should not set the wettbewerbskontext but the loading state when technical error on wettbewerbskontextLadenFailed', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.wettbewerbskontextLadenFailed({ error: technicalErrorResponse })
            );

            expect(state).toEqual({
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'technical-error',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
        it('should not set the wettbewerbskontext but the loading state when session expired on wettbewerbskontextLadenFailed', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.wettbewerbskontextLadenFailed({ error: unauthorizedErrorResponse })
            );

            expect(state).toEqual({
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'unauthorized',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
        it('should not set the wettbewerbskontext but the loading state when loading the wettbewerbskontext is forbidden', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.wettbewerbskontextLadenFailed({ error: forbiddenErrorResponse })
            );

            expect(state).toEqual({
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'forbidden',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
    });

    describe('schulkollegium tests', () => {
        const previousState: SchulenState = {
            wettbewerbskontext,
            wettbewerbskontextLoadState: 'loaded',
            schulkollegiumLoadState: 'not-loaded',
        };

        it('should set the kollegium and the loading state when loaded and same schule', () => {
            const schulkollegium: Schulkollegium = {
                schulkuerzel: 'SCHULE-1',
                kollegium: [
                    { schulkuerzel: 'SCHULE-1', fullName: 'Leo Lemma' },
                    { schulkuerzel: 'SCHULE-1', fullName: 'Rita Reihe' },
                ],
            };

            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.schulkollegiumGeladen({ schulkollegium })
            );

            const expectedWettbewerbskontext = {
                ...wettbewerbskontext,
                kollegen: [
                    { schulkuerzel: 'SCHULE-1', fullName: 'Leo Lemma' },
                    { schulkuerzel: 'SCHULE-1', fullName: 'Rita Reihe' },
                ],
            };

            expect(state).toEqual({
                wettbewerbskontext: expectedWettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'loaded',
            });
        });
        it('should not change the kollegium but set the load state when loaded and other schule', () => {
            const schulkollegium: Schulkollegium = {
                schulkuerzel: 'SCHULE-2',
                kollegium: [
                    { schulkuerzel: 'SCHULE-2', fullName: 'Leo Lemma' },
                    { schulkuerzel: 'SCHULE-2', fullName: 'Rita Reihe' },
                ],
            };

            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.schulkollegiumGeladen({ schulkollegium })
            );

            expect(state).toEqual({
                wettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'loaded',
            });
        });
        it('should not change the kollegium but set the load state when technical error on schulkollegiumLadenFailed', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.schulkollegiumLadenFailed({ error: technicalErrorResponse })
            );

            const expectedWettbewerbskontext = { ...wettbewerbskontext, kollegen: [] };

            expect(state).toEqual({
                wettbewerbskontext: expectedWettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'technical-error',
            });
        });
        it('should not change the kollegium but set the load state when unauthorized on schulkollegiumLadenFailed', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.schulkollegiumLadenFailed({ error: unauthorizedErrorResponse })
            );

            const expectedWettbewerbskontext = { ...wettbewerbskontext, kollegen: [] };

            expect(state).toEqual({
                wettbewerbskontext: expectedWettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'unauthorized',
            });
        });
        it('should not change the kollegium but set the load state when schulkollegiumLadenFailed with 403', () => {
            const state = schulenFeature.reducer(
                previousState,
                SchuleActions.schulkollegiumLadenFailed({ error: forbiddenErrorResponse })
            );

            const expectedWettbewerbskontext = { ...wettbewerbskontext, kollegen: [] };

            expect(state).toEqual({
                wettbewerbskontext: expectedWettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'forbidden',
            });
        });
    });

    describe('lehrpersonBerechtigungFailed', () => {
        it('should reset the loadStates when lehrpersonBerechtigungFailed', () => {
            const previousState: SchulenState = {
                wettbewerbskontext,
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'loaded',
            };
            const state = schulenFeature.reducer(previousState, lehrpersonBerechtigungVerweigert);

            expect(state).toEqual({
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'forbidden',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
    });

    describe('schuldashboardVerlassen', () => {
        it('should reset wettbewerbskontext and loading states', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: {
                    ...wettbewerbskontext,
                    kollegen: [
                        { schulkuerzel: 'SCHULE-1', fullName: 'Leo Lemma' },
                        { schulkuerzel: 'SCHULE-1', fullName: 'Rita Reihe' },
                    ],
                },
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'loaded',
            };

            const state = schulenFeature.reducer(previousState, SchuleActions.schuldashboardVerlassen());

            expect(state).toEqual({
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'not-loaded',
                schulkollegiumLoadState: 'not-loaded',
            });
        });
    });

    describe('teilnahmeAngemeldet', () => {
        const teilnahme: Schulteilnahme = {
            angemeldetAm: '27.02.2026',
            anzahlKinder: 56,
            anzahlKlassen: 2,
            anzahlLoesungszettel: 14,
            auswertungsart: 'ONLINE',
            jahr: 2026,
            schule: schulen[0],
        };

        it('should return the previous state when wettbewerbskontext undefined', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: undefined,
                wettbewerbskontextLoadState: 'not-loaded',
                schulkollegiumLoadState: 'not-loaded',
            };

            const state = schulenFeature.reducer(previousState, schulteilnahmeAngemeldet({ teilnahme }));

            expect(state).toBe(previousState);
        });

        it('should set the new anmeldetstatus and add the new teilnahme to teilnahmerefs when not contained', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: {
                    ...wettbewerbskontext,
                    teilnahmerefs: [{ jahr: 2025, teilnahmenummer: 'SCHULE-1' }],
                },
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'not-loaded',
            };

            const state = schulenFeature.reducer(previousState, schulteilnahmeAngemeldet({ teilnahme }));

            expect(state).toEqual({
                wettbewerbskontextLoadState: 'loaded',
                wettbewerbskontext: {
                    anmeldestatus: ANMELDESTATUS.bereitsAngemeldet,
                    teilnahmerefs: [
                        { jahr: 2025, teilnahmenummer: 'SCHULE-1' },
                        { jahr: 2026, teilnahmenummer: 'SCHULE-1' },
                    ],
                    kollegen: [{ schulkuerzel: 'SCHULE-1', fullName: 'Anna Johanna' }],
                    vertragDSGVOVorhanden: true,
                    schule: schulen[0],
                },
                schulkollegiumLoadState: 'not-loaded',
            });
        });

        it('should set the new anmeldetstatus but keep teilnahmerefs when already contained', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: {
                    ...wettbewerbskontext,
                    teilnahmerefs: [{ jahr: 2026, teilnahmenummer: 'SCHULE-1' }],
                },
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'not-loaded',
            };

            const state = schulenFeature.reducer(previousState, schulteilnahmeAngemeldet({ teilnahme }));

            expect(state).toEqual({
                wettbewerbskontextLoadState: 'loaded',
                wettbewerbskontext: {
                    anmeldestatus: ANMELDESTATUS.bereitsAngemeldet,
                    teilnahmerefs: [{ jahr: 2026, teilnahmenummer: 'SCHULE-1' }],
                    kollegen: [{ schulkuerzel: 'SCHULE-1', fullName: 'Anna Johanna' }],
                    vertragDSGVOVorhanden: true,
                    schule: schulen[0],
                },
                schulkollegiumLoadState: 'not-loaded',
            });
        });

        it('should keep the current school context when another school was registered', () => {
            const previousState: SchulenState = {
                wettbewerbskontext: {
                    ...wettbewerbskontext,
                    schule: schulen[1],
                    kollegen: [],
                    teilnahmerefs: [
                        {
                            jahr: 2026,
                            teilnahmenummer: 'SCHULE-2',
                        },
                    ],
                    anmeldestatus: ANMELDESTATUS.bereitsAngemeldet,
                },
                wettbewerbskontextLoadState: 'loaded',
                schulkollegiumLoadState: 'not-loaded',
            };

            const teilnahmeAndereSchule: Schulteilnahme = {
                ...teilnahme,
                schule: schulen[0],
            };

            const state = schulenFeature.reducer(
                previousState,
                schulteilnahmeAngemeldet({ teilnahme: teilnahmeAndereSchule })
            );

            expect(state).toBe(previousState);
        });
    });

    describe('reset and userLoggedOut', () => {
        const previousState: SchulenState = {
            wettbewerbskontext: undefined,
            wettbewerbskontextLoadState: 'not-loaded',
            schulkollegiumLoadState: 'not-loaded',
        };

        it('should reset to the initialState on userLoggedOut', () => {
            const state = schulenFeature.reducer(previousState, userLoggedOut());
            expect(state).toBe(initialSchulenState);
        });
    });
});
