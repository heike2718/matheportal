import { describe, expect, it } from 'vitest';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { SchulteilnahmeActions } from './schulteilnahme.actions';

describe('schulteilnahmeReducer klasse ändern', () => {
    const { teilnahme, klassen, geaenderteKlasse, klasseAndereSchule, fuchsklasseDetails, tuxklasseDetails, fehler } =
        createSchulteilnahmeTestdaten();

    describe('klasseGeaendert', () => {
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
                SchulteilnahmeActions.klasseGeaendert({ klasse: geaenderteKlasse })
            );

            expect(state).toBe(previousState);
        });

        it('should replace the changed klasse and ausgeaehlte Klasse when it is selected', () => {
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
                        anzahlKinder: 2,
                        anzahlLoesungszettel: 2,
                        version: 0,
                    },
                    {
                        name: 'Eichhörnchenklasse',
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
                    name: 'Eichhörnchenklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    kinder: [],
                    version: 0,
                },
            });
        });

        it('should replace the changed klasse and ausgeaehlte Klasse when another Klasse is selected', () => {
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
                        anzahlKinder: 2,
                        anzahlLoesungszettel: 2,
                        version: 0,
                    },
                    {
                        name: 'Eichhörnchenklasse',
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
                    name: 'Fuchsklasse',
                    schulkuerzel: 'S1234567',
                    uuid: 'abcdef',
                    kinder: [
                        {
                            uuid: 'KIND-1',
                            teilnahmekuerzel: klassen[0].schulkuerzel,
                            klasseId: klassen[0].uuid,
                            klassenstufe: 'EINS',
                            sprache: 'DE',
                            vorname: 'Arthur',
                            nachname: 'Engel',
                            potenzielleDublette: false,
                            version: 0,
                        },
                        {
                            uuid: 'KIND-2',
                            teilnahmekuerzel: klassen[0].schulkuerzel,
                            klasseId: klassen[0].uuid,
                            klassenstufe: 'EINS',
                            sprache: 'DE',
                            vorname: 'Amelie',
                            nachname: 'Emaille',
                            potenzielleDublette: false,
                            wettbewerbsergebnis: {
                                punkte: '28,75',
                                kaengurusprung: 4,
                            },
                            version: 0,
                        },
                    ],
                    version: 0,
                },
            });
        });

        it('should replace the changed klasse but not ausgewaehlteKlasse when it belongs to the same school and another klasse is selected', () => {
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
                        anzahlKinder: 2,
                        anzahlLoesungszettel: 2,
                        version: 0,
                    },
                    {
                        name: 'Eichhörnchenklasse',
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
                    name: 'Fuchsklasse',
                    schulkuerzel: 'S1234567',
                    uuid: 'abcdef',
                    kinder: [
                        {
                            uuid: 'KIND-1',
                            teilnahmekuerzel: klassen[0].schulkuerzel,
                            klasseId: klassen[0].uuid,
                            klassenstufe: 'EINS',
                            sprache: 'DE',
                            vorname: 'Arthur',
                            nachname: 'Engel',
                            potenzielleDublette: false,
                            version: 0,
                        },
                        {
                            uuid: 'KIND-2',
                            teilnahmekuerzel: klassen[0].schulkuerzel,
                            klasseId: klassen[0].uuid,
                            klassenstufe: 'EINS',
                            sprache: 'DE',
                            vorname: 'Amelie',
                            nachname: 'Emaille',
                            potenzielleDublette: false,
                            wettbewerbsergebnis: {
                                punkte: '28,75',
                                kaengurusprung: 4,
                            },
                            version: 0,
                        },
                    ],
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
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseGeaendert({ klasse: klasseAndereSchule })
            );

            expect(state).toBe(previousState);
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
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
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
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel: '7654321S', error })
            );

            expect(state).toBe(previousState);
        });
    });
});
