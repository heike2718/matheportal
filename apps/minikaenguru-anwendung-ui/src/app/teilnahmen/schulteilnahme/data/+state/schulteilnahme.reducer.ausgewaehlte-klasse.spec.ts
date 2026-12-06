import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';

describe('schulteilnahmeReducer: ausgewaehlte Klasse', () => {
    const { teilnahme, klassen, klassenAndereSchule } = createSchulteilnahmeTestdaten();

    describe('klasseAusRouteErmittelt', () => {
        it('should not change the state when teilnahme undefined', () => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.klasseAusRouteErmittelt({ klasse: klassen[0] })
            );

            expect(state).toBe(initialSchulteilnahmeState);
        });

        it('should set ausgewaehlteKlasse for the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAusRouteErmittelt({ klasse: klassen[0] })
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
                anmeldendePersonLoadState: 'not-found',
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
                ausgewaehlteKlasse: {
                    name: 'Fuchsklasse',
                    schulkuerzel: 'S1234567',
                    uuid: 'abcdef',
                    anzahlKinder: 2,
                    anzahlLoesungszettel: 2,
                    version: 0,
                },
            });
        });

        it('should set the other klasse for the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Fuchsklasse',
                    schulkuerzel: 'S1234567',
                    uuid: 'abcdef',
                    anzahlKinder: 2,
                    anzahlLoesungszettel: 2,
                    version: 0,
                },
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAusRouteErmittelt({ klasse: klassen[1] })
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
                anmeldendePersonLoadState: 'not-found',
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
                ausgewaehlteKlasse: {
                    name: 'Tuxklasse',
                    schulkuerzel: 'S1234567',
                    uuid: '123456',
                    anzahlKinder: 1,
                    anzahlLoesungszettel: 0,
                    version: 0,
                },
            });
        });

        it('should preserve the state when the klasse belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                ausgewaehlteKlasse: {
                    name: 'Fuchsklasse',
                    schulkuerzel: 'S1234567',
                    uuid: 'abcdef',
                    anzahlKinder: 2,
                    anzahlLoesungszettel: 2,
                    version: 0,
                },
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseAusRouteErmittelt({ klasse: klassenAndereSchule[0] })
            );

            expect(state).toBe(previousState);
        });
    });
});
