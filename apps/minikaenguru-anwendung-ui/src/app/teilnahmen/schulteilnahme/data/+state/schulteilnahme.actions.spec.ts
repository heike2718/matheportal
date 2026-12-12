import { Schule } from '../../../../core/model/schulkatalog.model';
import { AUSWERUNGSART } from '../../../model/teilnahme.model';
import { Klasse, KlasseRequest, Schulteilnahme, Person, KlasseDetails } from '../../model/schulteilnahme.model';
import { SchulteilnahmeActions } from './schulteilnahme.actions';

describe('SchulteilnahmeActions', () => {
    const klasse: Klasse = {
        name: 'Tuxklasse',
        schulkuerzel: 'S1234567',
        uuid: 'abcdef',
        anzahlKinder: 0,
        anzahlLoesungszettel: 0,
        version: 0,
    };

    const schule: Schule = {
        kuerzel: 'S1234567',
        name: 'Albert-Einstein-Schule',
        ort: {
            kuerzel: 'O-1',
            name: 'Ulm',
            anzahlSchulen: 45,
            land: {
                kuerzel: 'DE-BW',
                name: 'Baden-Württemberg',
                anzahlOrte: 1345,
            },
        },
    };

    describe('schulteilnahmeAnmelden actions', () => {
        it('should create the schulteilnahmeAnmelden action', () => {
            const action = SchulteilnahmeActions.schulteilnahmeAnmelden({
                schulkuerzel: 'S1234567',
                auswertungsart: AUSWERUNGSART.online,
            });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] schulteilnahmeAnmelden',
                schulkuerzel: 'S1234567',
                auswertungsart: AUSWERUNGSART.online,
            });
        });

        it('should create the teilnahmeAngemeldet action', () => {
            const teilnahme: Schulteilnahme = {
                angemeldetAm: '02.04.2026',
                anzahlKinder: 3,
                anzahlKlassen: 0,
                anzahlLoesungszettel: 2,
                auswertungsart: 'ONLINE',
                jahr: 2026,
                schule,
            };

            const action = SchulteilnahmeActions.teilnahmeAngemeldet({ teilnahme });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] teilnahmeAngemeldet',
                teilnahme,
            });
        });

        it('should create the teilnahmeAnmeldenFailed action', () => {
            const error = new Error('uiuiui');
            const action = SchulteilnahmeActions.teilnahmeAnmeldenFailed({ error });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] teilnahmeAnmeldenFailed',
                error,
            });
        });
    });

    describe('auswertungsartActions', () => {
        it('should create the auswertungsartWaehlen action', () => {
            const action = SchulteilnahmeActions.auswertungsartWaehlen();

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] auswertungsartWaehlen',
            });
        });

        it('should create the auswertungsartGewaehlt action', () => {
            const action = SchulteilnahmeActions.auswertungsartGewaehlt({ auswertungsart: AUSWERUNGSART.offline });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] auswertungsartGewaehlt',
                auswertungsart: AUSWERUNGSART.offline,
            });
        });

        it('should create the auswertungsartAendern action', () => {
            const action = SchulteilnahmeActions.auswertungsartAendern({ neueAuswertungsart: AUSWERUNGSART.offline });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] auswertungsartAendern',
                neueAuswertungsart: AUSWERUNGSART.offline,
            });
        });
    });

    describe('schulteilnahmeLaden actions', () => {
        it('should create the ensureSchulteilnahmeGeladen action', () => {
            const action = SchulteilnahmeActions.ensureSchulteilnahmeGeladen({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] ensureSchulteilnahmeGeladen',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the schulteilnahmeLaden action', () => {
            const action = SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] schulteilnahmeLaden',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the teilnahmeGeladen action', () => {
            const teilnahme: Schulteilnahme = {
                angemeldetAm: '02.04.2026',
                anzahlKinder: 3,
                anzahlKlassen: 0,
                anzahlLoesungszettel: 2,
                auswertungsart: 'ONLINE',
                jahr: 2026,
                schule,
            };

            const action = SchulteilnahmeActions.teilnahmeGeladen({ teilnahme });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] teilnahmeGeladen',
                teilnahme,
            });
        });

        it('should create the teilnahmeLadenFailed action', () => {
            const error = new Error('uiuiui');
            const action = SchulteilnahmeActions.teilnahmeLadenFailed({ error });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] teilnahmeLadenFailed',
                error,
            });
        });
    });

    describe('anmeldendePerson actions', () => {
        it('should create the anmeldendePersonLaden action', () => {
            const action = SchulteilnahmeActions.anmeldendePersonLaden({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] anmeldendePersonLaden',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the anmeldendePersonLadenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const error = new Error('uiuiui');
            const action = SchulteilnahmeActions.anmeldendePersonLadenFailed({ schulkuerzel, error });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] anmeldendePersonLadenFailed',
                schulkuerzel,
                error,
            });
        });

        it('should create the anmeldendePersonGeladen action', () => {
            const person: Person = {
                schulkuerzel: 'S1234567',
                fullName: 'Rita Reihe',
            };
            const action = SchulteilnahmeActions.anmeldendePersonGeladen({ person });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] anmeldendePersonGeladen',
                person,
            });
        });
    });

    describe('klassenLaden actions', () => {
        it('should create the ensureKlassenGeladen action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.ensureKlassenGeladen({ schulkuerzel });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] ensureKlassenGeladen',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the klassenLaden action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klassenLaden({ schulkuerzel });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klassenLaden',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the klassenGeladen action', () => {
            const schulkuerzel = 'S1234567';
            const klassen: Klasse[] = [klasse];
            const action = SchulteilnahmeActions.klassenGeladen({ schulkuerzel, klassen });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klassenGeladen',
                schulkuerzel: 'S1234567',
                klassen: [
                    {
                        name: 'Tuxklasse',
                        schulkuerzel: 'S1234567',
                        uuid: 'abcdef',
                        anzahlKinder: 0,
                        anzahlLoesungszettel: 0,
                        version: 0,
                    },
                ],
            });
        });

        it('should create the klassenLadenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klassenLadenFailed({ schulkuerzel, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klassenLadenFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });
    });

    describe('klassenNeuLaden', () => {
        it('should create the klassenNeuLaden action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klassenNeuLaden({ schulkuerzel });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klassenNeuLaden',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the klassenNeuLadenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klassenNeuLadenFailed({ schulkuerzel, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klassenNeuLadenFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });
    });

    it('should create the klasseAusgewaehlt action', () => {
        const action = SchulteilnahmeActions.klasseAusgewaehlt({ klasse });

        expect(action).toEqual({
            type: '[MKA Schulteilnahme] klasseAusgewaehlt',
            klasse,
        });
    });

    describe('klasseDetails actions', () => {
        it('should create the klasseDetailsLaden action', () => {
            const action = SchulteilnahmeActions.klasseDetailsLaden({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseDetailsLaden',
                klasse,
            });
        });

        it('should create the klasseDetailsLaden action', () => {
            const klasseDetails: KlasseDetails = {
                uuid: 'abcdef',
                schulkuerzel: 'S1234567',
                name: 'Fuchsklasse',
                kinder: [],
                version: 3,
            };
            const action = SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseDetailsGeladen',
                klasseDetails,
            });
        });

        it('should create the klasseDetailsLadenFailed action', () => {
            const action = SchulteilnahmeActions.klasseDetailsLadenFailed({ klasse, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseDetailsLadenFailed',
                klasse,
                error: new Error('uiuiui'),
            });
        });
    });

    describe('klasseAnlegen actions', () => {
        it('should create the klasseAnlegenRequested action', () => {
            const action = SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAnlegenRequested',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the klasseAnlegen action', () => {
            const klasseRequest: KlasseRequest = {
                name: 'Luchsklasse',
                version: 0,
            };

            const action = SchulteilnahmeActions.klasseAnlegen({ schulkuerzel: 'S1234567', klasseRequest });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAnlegen',
                schulkuerzel: 'S1234567',
                klasseRequest: {
                    name: 'Luchsklasse',
                    version: 0,
                },
            });
        });

        it('should create the klasseAngelegt action', () => {
            const action = SchulteilnahmeActions.klasseAngelegt({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAngelegt',
                klasse,
            });
        });

        it('should create the klasseAnlegenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAnlegenFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });
    });

    describe('klasseAendern actions', () => {
        it('should create the klasseAendernRequested action', () => {
            const action = SchulteilnahmeActions.klasseAendernRequested({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAendernRequested',
                klasse,
            });
        });

        it('should create the klasseAendern action', () => {
            const klasseRequest: KlasseRequest = {
                name: 'Luchsklasse',
                version: 0,
            };

            const action = SchulteilnahmeActions.klasseAendern({
                schulkuerzel: 'S1234567',
                klasseId: 'abcdef',
                klasseRequest,
            });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAendern',
                schulkuerzel: 'S1234567',
                klasseId: 'abcdef',
                klasseRequest: {
                    name: 'Luchsklasse',
                    version: 0,
                },
            });
        });

        it('should create the klasseAendernRequested action', () => {
            const action = SchulteilnahmeActions.klasseAendernRequested({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAendernRequested',
                klasse,
            });
        });

        it('should create the klasseGeaendert action', () => {
            const action = SchulteilnahmeActions.klasseGeaendert({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseGeaendert',
                klasse,
            });
        });

        it('should create the klasseAendernFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseAendernFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });
    });

    describe('klasseLoeschen actions', () => {
        it('should create the klasseLoeschenRequested action', () => {
            const action = SchulteilnahmeActions.klasseLoeschenRequested({ klasse });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseLoeschenRequested',
                klasse,
            });
        });

        it('should create the klasseLoeschen action', () => {
            const action = SchulteilnahmeActions.klasseLoeschen({ schulkuerzel: 'S1234567', klasseId: 'abcdef' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseLoeschen',
                schulkuerzel: 'S1234567',
                klasseId: 'abcdef',
            });
        });

        it('should create the klasseGeloescht action', () => {
            const action = SchulteilnahmeActions.klasseGeloescht({ schulkuerzel: 'S1234567', klasseId: 'abcdef' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseGeloescht',
                schulkuerzel: 'S1234567',
                klasseId: 'abcdef',
            });
        });

        it('should create the klasseLoeschenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error: new Error('uiuiui') });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] klasseLoeschenFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });

        it('should create the alleKlassenLoeschenRequested action', () => {
            const action = SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] alleKlassenLoeschenRequested',
                schulkuerzel: 'S1234567',
            });
        });
    });

    describe('alleKlassenLoeschen actions', () => {
        it('should create the alleKlassenLoeschen action', () => {
            const action = SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] alleKlassenLoeschen',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the alleKlassenGeloescht action', () => {
            const action = SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: 'S1234567' });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] alleKlassenGeloescht',
                schulkuerzel: 'S1234567',
            });
        });

        it('should create the alleKlassenLoeschenFailed action', () => {
            const schulkuerzel = 'S1234567';
            const action = SchulteilnahmeActions.alleKlassenLoeschenFailed({
                schulkuerzel,
                error: new Error('uiuiui'),
            });

            expect(action).toEqual({
                type: '[MKA Schulteilnahme] alleKlassenLoeschenFailed',
                schulkuerzel: 'S1234567',
                error: new Error('uiuiui'),
            });
        });
    });
});
