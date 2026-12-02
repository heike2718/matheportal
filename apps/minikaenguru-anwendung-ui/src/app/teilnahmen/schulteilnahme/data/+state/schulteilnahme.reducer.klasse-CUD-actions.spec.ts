import { describe, expect, it } from 'vitest';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { SchulteilnahmeActions } from './schulteilnahme.actions';

describe('schulteilnahmeReducer Create Update Delete', () => {
    const { teilnahme, klassen, neueKlasse, geaenderteKlasse, klasseAndereSchule, fehler } =
        createSchulteilnahmeTestdaten();

    describe('klasseAngelegt', () => {
        it('should preserve state when teilnahme undefined', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: undefined,
                teilnahmeLoadState: 'not-loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAngelegt({ klasse: neueKlasse })
            );

            expect(state).toBe(previousState);
        });

        it('should add neue klasse to klassen when it belongs to the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAngelegt({ klasse: neueKlasse })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
                    angemeldetDurch: undefined,
                    anzahlKinder: 3,
                    anzahlKlassen: 3,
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
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                    {
                        name: 'Luchsklasse',
                        schulkuerzel: 'S1234567',
                        uuid: 'eeeeee',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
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
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAngelegt({ klasse: klasseAndereSchule })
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
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: undefined,
            });
        });
    });

    describe('klasseAnlegenFailed', () => {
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
                SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel: 'S1234567', error })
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
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel: 'S1234567', error })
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
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel: '7654321S', error })
            );

            expect(state).toBe(previousState);
        });
    });

    describe('klasseGeaendert', () => {
        it('should preserve state when teilnahme undefined', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: undefined,
                teilnahmeLoadState: 'not-loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: klassen[1],
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeaendert({ klasse: geaenderteKlasse })
            );

            expect(state).toBe(previousState);
        });

        it('should replace the changed klasse when it belongs to the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 2,
                },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: klassen[1],
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeaendert({ klasse: geaenderteKlasse })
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
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                    {
                        name: 'Eichhörnchenklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Eichhörnchenklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    anzahlKinder: 0,
                    anzahlLoesungszettel: 0,
                    version: 0,
                },
            });
        });

        it('should preserve state when klasse belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, anzahlKlassen: 2 },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: klassen[1],
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeaendert({ klasse: klasseAndereSchule })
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
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: '123456',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Tuxklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    anzahlKinder: 0,
                    anzahlLoesungszettel: 0,
                    version: 0,
                },
            });
        });
    });

    describe('klasseAendernFailed', () => {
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
                SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel: 'S1234567', error })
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
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel: 'S1234567', error })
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
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel: '7654321S', error })
            );

            expect(state).toBe(previousState);
        });
    });
});
