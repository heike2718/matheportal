import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';
import { createSchulteilnahmeTestdaten } from './schulteilnahme.reducer.testdaten';

describe('schulteilnahmeReducer: ausgewaehlte Klasse', () => {
    const {
        teilnahme,
        klassen,
        klassenAndereSchule,
        fuchsklasseDetails,
        tuxklasseDetails,
        klasseDetailsAndereSchule,
        fehler,
    } = createSchulteilnahmeTestdaten();

    describe('klasseAusgewaehlt', () => {
        it.each(['loaded', 'not-loaded', 'not-found', 'technical-error', 'forbidden', 'unauthorized'] as const)(
            'should ignore the action klasseAusgewaehlt when loadStates are %s',
            loadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: loadState,
                    anmeldendePersonLoadState: loadState,
                    klassen,
                    klassenLoadState: loadState,
                    klasseDetailsLoadState: loadState,
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseAusgewaehlt({ klasse: klassenAndereSchule[0] })
                );

                expect(state).toBe(previousState);
            }
        );
    });

    describe('klasseDetailsLaden', () => {
        it('should reset ausgewaehlteKlasse and klasseDetailsLoadState when teilname undefined', () => {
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
                SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[1] })
            );

            expect(state).toEqual({
                teilnahme: undefined,
                teilnahmeLoadState: 'not-loaded',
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
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });

        it('should reset ausgewaehlteKlasse and klasseDetailsLoadState when teilname belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme,
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassenAndereSchule[0] })
            );

            expect(state).toEqual({
                teilnahme: {
                    angemeldetAm: '02.04.2026',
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
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            });
        });

        it.each(['loaded', 'not-found', 'technical-error'] as const)(
            'should reset ausgewaehlteKlasse and klasseDetailsLoadState when teilnahme belongs to the same school, ausgewaehlteKlasse is the same and klasseDetailsLoadState is %s',
            klasseDetailsLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: 'loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState,
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] })
                );

                expect(state).toEqual({
                    teilnahme: {
                        angemeldetAm: '02.04.2026',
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
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                });
            }
        );

        it.each(['loaded', 'not-loaded', 'not-found', 'technical-error'] as const)(
            'should reset ausgewaehlteKlasse and klasseDetailsLoadState when teilnahme belongs to the same school another Klasse is ausgewaehlt and klasseDetailsLoadState is %s',
            klasseDetailsLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: 'loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen: klassenAndereSchule,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState,
                    ausgewaehlteKlasse: tuxklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] })
                );

                expect(state).toEqual({
                    teilnahme: {
                        angemeldetAm: '02.04.2026',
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
                    klassen: [
                        {
                            name: 'Kastanienklasse',
                            schulkuerzel: '7654321S',
                            uuid: '987654',
                            anzahlKinder: 0,
                            anzahlLoesungszettel: 0,
                            version: 0,
                        },
                    ],
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState: 'not-loaded',
                    ausgewaehlteKlasse: undefined,
                });
            }
        );

        it.each(['unauthorized', 'forbidden'] as const)(
            'should preserve the state when teilnahme belongs to the same school, ausgewaehlteKlasse is the same and klasseDetailsLoadState is %s',
            klasseDetailsLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: 'loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState,
                    ausgewaehlteKlasse: undefined,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] })
                );

                expect(state).toBe(previousState);
            }
        );

        it.each(['unauthorized', 'forbidden'] as const)(
            'should preserve the state when teilnahme belongs to the same school, another Klasse is ausgewaehlteKlasse klasseDetailsLoadState is %s',
            klasseDetailsLoadState => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: 'loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState,
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[1] })
                );

                expect(state).toBe(previousState);
            }
        );
    });

    describe('klasseDetailsGeladen', () => {
        it('should preserve the state when teilnahme undefined', () => {
            const state = schulteilnahmeFeature.reducer(
                initialSchulteilnahmeState,
                SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: fuchsklasseDetails })
            );

            expect(state).toBe(initialSchulteilnahmeState);
        });

        it('should preserve the state when the klasse belongs to another school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: klasseDetailsAndereSchule })
            );

            expect(state).toBe(previousState);
        });

        it('should set ausgewaehlteKlasse and klasseDetailsLoadState when ausgewaehlte klasse is undefined and details loaded for the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'not-loaded',
                ausgewaehlteKlasse: undefined,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: fuchsklasseDetails })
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

        it('should set the other klasse when teilnahme defined and klasseDetails belongs to the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: tuxklasseDetails,
            };
            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: fuchsklasseDetails })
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

        it('should set other ausgewaelte Klasse when it belongs to the same school', () => {
            const previousState: SchulteilnahmeState = {
                teilnahme: { ...teilnahme, angemeldetDurch: undefined },
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-found',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: tuxklasseDetails })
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

    describe('klasseDetailsLadenFailed', () => {
        const fehlerBeimLaden = [
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ];
        it.each([
            { name: 'HTTP 401', error: fehler.http401, expectedLoadState: 'unauthorized' },
            { name: 'HTTP 403', error: fehler.http403, expectedLoadState: 'forbidden' },
            { name: 'HTTP 404', error: fehler.http404, expectedLoadState: 'not-found' },
            { name: 'HTTP 500', error: fehler.http500, expectedLoadState: 'technical-error' },
            { name: 'unexpected error', error: fehler.unexpected, expectedLoadState: 'technical-error' },
        ] as const)(
            'should reset ausgewaehlte and set klasseDetailsLoadState to $expectedLoadState for $name and the same school',
            ({ error, expectedLoadState }) => {
                const previousState: SchulteilnahmeState = {
                    teilnahme,
                    teilnahmeLoadState: 'loaded',
                    anmeldendePersonLoadState: 'not-loaded',
                    klassen,
                    klassenLoadState: 'loaded',
                    klasseDetailsLoadState: 'loaded',
                    ausgewaehlteKlasse: fuchsklasseDetails,
                };

                const state = schulteilnahmeFeature.reducer(
                    previousState,
                    SchulteilnahmeActions.klasseDetailsLadenFailed({
                        klasse: klassen[0],
                        error,
                    })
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
                    klasseDetailsLoadState: expectedLoadState,
                    ausgewaehlteKlasse: undefined,
                });
            }
        );

        it.each([
            { name: 'HTTP 401', error: fehler.http401 },
            { name: 'HTTP 403', error: fehler.http403 },
            { name: 'HTTP 404', error: fehler.http404 },
            { name: 'HTTP 500', error: fehler.http500 },
            { name: 'unexpected error', error: fehler.unexpected },
        ] as const)('should ignore a late $name for another school', ({ error }) => {
            const previousState: SchulteilnahmeState = {
                teilnahme,
                teilnahmeLoadState: 'loaded',
                anmeldendePersonLoadState: 'not-loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            const state = schulteilnahmeFeature.reducer(
                previousState,
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassenAndereSchule[0],
                    error,
                })
            );

            expect(state).toBe(previousState);
        });

        describe.each(fehlerBeimLaden)('without teilnahme and $name', ({ error }) => {
            it.each(['not-loaded', 'unauthorized', 'forbidden', 'not-found', 'technical-error'] as const)(
                'should ignore the error when klasseDetailsLoadState is %s',
                klasseDetailsLoadState => {
                    const previousState: SchulteilnahmeState = {
                        ...initialSchulteilnahmeState,
                        klasseDetailsLoadState,
                    };

                    const state = schulteilnahmeFeature.reducer(
                        previousState,
                        SchulteilnahmeActions.klasseDetailsLadenFailed({
                            klasse: klassenAndereSchule[0],
                            error,
                        })
                    );

                    expect(state).toBe(previousState);
                }
            );
        });
    });
});
