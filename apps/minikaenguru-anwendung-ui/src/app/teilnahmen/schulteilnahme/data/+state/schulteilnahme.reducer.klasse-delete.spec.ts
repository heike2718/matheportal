import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';

describe('schulteilnahmeReducer klassen loeschen', () => {
    const { teilnahme, klassen, klasseAndereSchule, fehler, fuchsklasseDetails, tuxklasseDetails } =
        createSchulteilnahmeTestdaten();

    describe('klasse geloescht', () => {
        it('should preserve state when teilnahme undefined', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: undefined,
                teilnahmeLoadState: 'not-loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeloescht({ schulkuerzel: 'S1234567', klasseId: 'abcdef' })
            );

            expect(state).toBe(previousState);
        });

        it('should remove the deleted klasse when it belongs to the same school and another klasse is selected', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeloescht({
                    schulkuerzel: klassen[0].schulkuerzel,
                    klasseId: klassen[0].uuid,
                })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 1,
                    anzahlKlassen: 1,
                    anzahlLoesungszettel: 0,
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
                klassen: [
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 1,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Tuxklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    kinder: [],
                    version: 0,
                },
            });
        });

        it('should remove the deleted klasse and reset ausgewaehlteKlasse when it belongs to the same school and the ausgewaehlteKlasse has been deleted', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeloescht({
                    schulkuerzel: klassen[0].schulkuerzel,
                    klasseId: klassen[0].uuid,
                })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 1,
                    anzahlKlassen: 1,
                    anzahlLoesungszettel: 0,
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
                klassen: [
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 1,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });

        it('should preserve state when klasse belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, anzahlKlassen: 2 },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeloescht({
                    schulkuerzel: klasseAndereSchule.schulkuerzel,
                    klasseId: klasseAndereSchule.uuid,
                })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 3,
                    anzahlKlassen: 2,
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
                klassen: [
                    {
                        name: 'Fuchsklasse',
                        schulkuerzel: 'S1234567',
                        uuid: 'abcdef',
                        anzahlKinder: 2,
                        anzahlLoesungszettel: 2,
                        version: 0,
                    },
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 1,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Tuxklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    kinder: [],
                    version: 0,
                },
            });
        });
    });

    describe('klasseLoeschenFailed', () => {
        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name teilnahme undefined', ({ error }) => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel: 'S1234567', error })
            );

            expect(state).toBe(initialSchulteilnahmeState);
        });

        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name and the same school', ({ error }) => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel: 'S1234567', error })
            );

            expect(state).toBe(previousState);
        });

        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name and another school', ({ error }) => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel: '7654321S', error })
            );

            expect(state).toBe(previousState);
        });
    });

    describe('alle klassen gelöscht', () => {
        it('should preserve state when teilnahme undefined', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: undefined,
                teilnahmeLoadState: 'not-loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: 'S1234567' })
            );

            expect(state).toBe(previousState);
        });

        it('should reset the state when it is the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: 'S1234567' })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 0,
                    anzahlKlassen: 0,
                    anzahlLoesungszettel: 0,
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
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });

        it('should preserve state when klasse belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, anzahlKlassen: 2 },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: '7654321S' })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 3,
                    anzahlKlassen: 2,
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
                klassen: [
                    {
                        name: 'Fuchsklasse',
                        schulkuerzel: 'S1234567',
                        uuid: 'abcdef',
                        anzahlKinder: 2,
                        anzahlLoesungszettel: 2,
                        version: 0,
                    },
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 1,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Tuxklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    kinder: [],
                    version: 0,
                },
            });
        });
    });

    describe('alleKlassenLoeschenFailed', () => {
        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name teilnahme undefined', ({ error }) => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel: 'S1234567', error })
            );

            expect(state).toBe(initialSchulteilnahmeState);
        });

        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name and the same school', ({ error }) => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel: 'S1234567', error })
            );

            expect(state).toBe(previousState);
        });

        it.each([
            { name: 'HTTP 400', error: fehler.http400 },
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 409', error: fehler.http409 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ])('should preserve state with error %name and another school', ({ error }) => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel: '7654321S', error })
            );

            expect(state).toBe(previousState);
        });
    });
});
