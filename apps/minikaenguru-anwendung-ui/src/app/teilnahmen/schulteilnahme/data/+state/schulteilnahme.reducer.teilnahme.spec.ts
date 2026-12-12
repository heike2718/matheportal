import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';

describe('schulteilnahmeReducer: Teilnahme', () => {
    const { teilnahme, klassen, fuchsklasseDetails, fehler } = createSchulteilnahmeTestdaten();

    describe('schulteilnahmeLaden', () => {
        it.each(['not-loaded', 'forbidden', 'unauthorized'] as const)(
            'should return the previous state when loadState is %s',
            teilnahmeLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState,
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen: [],
                    klassenLoadState: 'not-loaded',
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel: 'S1234567' })
                );

                expect(state).toBe(previousState);
            }
        );

        it('should return previous state when loadState is loaded and kuerzel is equal', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme,
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel: 'S1234567' })
            );

            expect(state).toBe(previousState);
        });

        it('should reset state when loadState is technical-error and kuerzel is equal', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme,
                teilnahmeLoadState: 'technical-error',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel: 'S1234567' })
            );

            expect(state).toBe(initialSchulteilnahmeState);
        });

        it.each(['loaded', 'technical-error'] as const)(
            'should reset state when loadState is %s and kuerzel is different',
            teilnahmeLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState,
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState: 'loaded',
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel: '7654321S' })
                );

                expect(state).toBe(initialSchulteilnahmeState);
            }
        );
    });

    describe('teilnahmeGeladen', () => {
        it('should set the state when teilnahmeGeladen', () => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.teilnahmeGeladen({ teilnahme })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 3,
                    anzahlKlassen: 1,
                    anzahlLoesungszettel: 2,
                    auswertungsart: 'ONLINE',
                    jahr: 2026,
                    schule: {
                        kuerzel: 'S1234567',
                        name: 'Baumschule',
                        ort: {
                            land: {
                                kuerzel: 'DE-BB',
                                name: 'Brandenburg',
                                anzahlOrte: 456,
                            },
                            kuerzel: 'O1234567',
                            name: 'Waldeck',
                            anzahlSchulen: 13,
                        },
                    },
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen: [],
                klassenLoadState: 'not-loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });
    });

    describe('teilnahmeLadenFailed', () => {
        it.each([
            { name: 'HTTP 401', error: fehler.http401, expectedLoadState: 'unauthorized' },
            { name: 'HTTP 403', error: fehler.http403, expectedLoadState: 'forbidden' },
            { name: 'HTTP 404', error: fehler.http404, expectedLoadState: 'not-found' },
            { name: 'HTTP 500', error: fehler.http500, expectedLoadState: 'technical-error' },
            { name: 'unexpected error', error: fehler.unexpected, expectedLoadState: 'technical-error' },
        ] as const)(
            'should reset teilnahme and set teilnahmeLoadState to $expectedLoadState for $name',
            ({ error, expectedLoadState }) => {
                const previousState: SchulteilnahmeState = {
                    teilnahme: undefined,
                    teilnahmeLoadState: 'not-loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState: 'loaded',
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.teilnahmeLadenFailed({ error })
                );

                expect(state).toEqual({
                    teilnahme: undefined,
                    teilnahmeLoadState: expectedLoadState,
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen: [],
                    klassenLoadState: 'not-loaded',
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                });
            }
        );
    });

    describe('teilnahmeAngemeldet', () => {
        it('should set the teilnahme and teilnahmeLoadState when initial state and teilnahme angemeldet', () => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.teilnahmeAngemeldet({ teilnahme })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 3,
                    anzahlKlassen: 1,
                    anzahlLoesungszettel: 2,
                    auswertungsart: 'ONLINE',
                    jahr: 2026,
                    schule: {
                        kuerzel: 'S1234567',
                        name: 'Baumschule',
                        ort: {
                            land: {
                                kuerzel: 'DE-BB',
                                name: 'Brandenburg',
                                anzahlOrte: 456,
                            },
                            kuerzel: 'O1234567',
                            name: 'Waldeck',
                            anzahlSchulen: 13,
                        },
                    },
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen: [],
                klassenLoadState: 'not-loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });
    });
});
