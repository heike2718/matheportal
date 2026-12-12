import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { of } from 'rxjs';
import { ERROR_MESSAGE_HANDLED_LOCALLY } from '@matheportal/feedback-contracts';
import { Auswertungsart, AUSWERUNGSART } from '../../model/teilnahme.model';
import { Schule } from '../../../core/model/schulkatalog.model';
import { MINIKAENGURU_ANWENDUNG_CONFIGURATION } from '../../../config/minikaenguru-anwendung.configuration';
import { SchulteilnahmeHttpService } from './schulteilnahme-http.service';
import { Klasse, KlasseDetails, KlasseRequest, Schulkind } from '../model/schulteilnahme.model';
import { Schulteilnahme } from '../model/schulteilnahme.model';

describe('SchulteilnahmeHttpService', () => {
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

    const teilnahme: Schulteilnahme = {
        angemeldetAm: '27.02.2027',
        anzahlKinder: 56,
        anzahlKlassen: 0,
        anzahlLoesungszettel: 14,
        auswertungsart: 'ONLINE',
        jahr: 2027,
        schule,
    };

    const klassen: Klasse[] = [
        {
            name: 'Fuchsklasse',
            schulkuerzel: 'S1234567',
            uuid: 'abcdef',
            anzahlKinder: 0,
            anzahlLoesungszettel: 0,
            version: 0,
        },
    ];

    const kinderFuchsklasse: Schulkind[] = [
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
    ];

    const fuchsklasseDetails: KlasseDetails = {
        name: 'Fuchsklasse',
        schulkuerzel: 'S1234567',
        uuid: 'abcdef',
        kinder: kinderFuchsklasse,
        version: 0,
    };

    it('schuleAnmelden ruft den vereinbarten Pfad mit POST und Auswertungsart auf', () => {
        const schulkuerzel = 'S1234567';
        const auswertungsart: Auswertungsart = AUSWERUNGSART.online;
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/aktuelle-teilnahme';

        const httpClientMock = {
            post: vi.fn().mockReturnValue(of(teilnahme)),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.schuleAnmelden(schulkuerzel, auswertungsart).subscribe();

        try {
            expect(httpClientMock.post).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                null,
                expect.objectContaining({
                    params: expect.any(HttpParams),
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.post.mock.calls[0][2];

            expect(options.params.get('auswertungsart')).toBe(auswertungsart);
            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('loadAktuelleSchulteilnahme ruft den vereinbarten Pfad mit GET auf', () => {
        const schulkuerzel = 'S1234567';
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/aktuelle-teilnahme';

        const httpClientMock = {
            get: vi.fn().mockReturnValue(of(teilnahme)),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.loadAktuelleSchulteilnahme(schulkuerzel).subscribe();

        try {
            expect(httpClientMock.get).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.get.mock.calls[0][1];

            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('loadAnmeldendePerson ruft den vereinbarten Pfad mit GET auf', () => {
        const schulkuerzel = 'S1234567';
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/aktuelle-teilnahme/anmeldende-person';

        const httpClientMock = {
            get: vi.fn().mockReturnValue(of(teilnahme)),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.loadAnmeldendePerson(schulkuerzel).subscribe();

        try {
            expect(httpClientMock.get).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.get.mock.calls[0][1];

            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('loadKlassen ruft den vereinbarten Pfad mit GET auf', () => {
        const schulkuerzel = 'S1234567';
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen';

        const httpClientMock = {
            get: vi.fn().mockReturnValue(of(klassen)),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.loadKlassen(schulkuerzel).subscribe();

        try {
            expect(httpClientMock.get).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.get.mock.calls[0][1];

            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('klasseAnlegen ruft den vereinbarten Pfad mit POST klasseRequest auf', () => {
        const schulkuerzel = 'S1234567';
        const klasseRequest: KlasseRequest = {
            name: 'Fuchsklasse',
            version: 0,
        };

        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen';

        const httpClientMock = {
            post: vi.fn().mockReturnValue(of(klassen[0])),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.klasseAnlegen(schulkuerzel, klasseRequest).subscribe();

        try {
            expect(httpClientMock.post).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                klasseRequest,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.post.mock.calls[0][2];
            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('klasseAendern ruft den vereinbarten Pfad mit PUT klasseRequest auf', () => {
        const schulkuerzel = 'S1234567';
        const klasseId = 'abcdef';
        const klasseRequest: KlasseRequest = {
            name: 'Fuchsklasse',
            version: 0,
        };

        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen/abcdef';

        const httpClientMock = {
            put: vi.fn().mockReturnValue(of(klassen[0])),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.klasseAendern(schulkuerzel, klasseId, klasseRequest).subscribe();

        try {
            expect(httpClientMock.put).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                klasseRequest,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.put.mock.calls[0][2];
            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('klasseLoeschen ruft den vereinbarten Pfad mit DELETE auf', () => {
        const schulkuerzel = 'S1234567';
        const klasseId = 'abcdef';

        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen/abcdef';

        const httpClientMock = {
            delete: vi.fn().mockReturnValue(of(klassen[0])),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.klasseLoeschen(schulkuerzel, klasseId).subscribe();

        try {
            expect(httpClientMock.delete).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.delete.mock.calls[0][1];
            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('klassenLoeschen ruft den vereinbarten Pfad mit DELETE auf', () => {
        const schulkuerzel = 'S1234567';

        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen';

        const httpClientMock = {
            delete: vi.fn().mockReturnValue(of(klassen[0])),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.klassenLoeschen(schulkuerzel).subscribe();

        try {
            expect(httpClientMock.delete).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.delete.mock.calls[0][1];
            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });

    it('loadKlasseDetails ruft den vereinbarten Pfad mit GET auf', () => {
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/schulen/S1234567/klassen/abcdef';

        const httpClientMock = {
            get: vi.fn().mockReturnValue(of(fuchsklasseDetails)),
        };

        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(SchulteilnahmeHttpService);

        const subscription = service.loadKlasseDetails(klassen[0].schulkuerzel, klassen[0].uuid).subscribe();

        try {
            expect(httpClientMock.get).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                expect.objectContaining({
                    context: expect.any(HttpContext),
                    withCredentials: true,
                })
            );

            const options = httpClientMock.get.mock.calls[0][1];

            expect(options.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);
        } finally {
            subscription.unsubscribe();
        }
    });
});
