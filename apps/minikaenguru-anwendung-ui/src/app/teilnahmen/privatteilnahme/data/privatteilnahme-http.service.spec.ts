import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext } from '@angular/common/http';
import { of } from 'rxjs';
import { ERROR_MESSAGE_HANDLED_LOCALLY } from '@matheportal/feedback-contracts';
import { PrivatteilnahmeHttpService } from './privatteilnahme-http.service';
import { MINIKAENGURU_ANWENDUNG_CONFIGURATION } from '../../../config/minikaenguru-anwendung.configuration';
import { Privatteilnahme } from '../model/privatteilnahme.model';

describe('PrivatteilnahmeHttpService', () => {
    const teilnahme: Privatteilnahme = {
        angemeldetAm: '27.02.2027',
        anzahlKinder: 56,
        anzahlLoesungszettel: 14,
        jahr: 2027,
        kuerzel: 'P123456789',
    };

    it('privatAnmelden ruft den vereinbarten Pfad mit POST auf', () => {
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/privatperson/me/aktuelle-teilnahme';

        const httpClientMock = {
            post: vi.fn().mockReturnValue(of(teilnahme)),
        };

        TestBed.configureTestingModule({
            providers: [
                PrivatteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(PrivatteilnahmeHttpService);

        const subscription = service.privatAnmelden().subscribe();

        try {
            expect(httpClientMock.post).toHaveBeenCalledExactlyOnceWith(
                apiUrl + expectedPath,
                null,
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

    it('loadAktuellePrivatteilnahme ruft den vereinbarten Pfad mit GET auf', () => {
        const apiUrl = 'https://example.test';
        const expectedPath = '/api/privatperson/me/aktuelle-teilnahme';

        const httpClientMock = {
            get: vi.fn().mockReturnValue(of(teilnahme)),
        };

        TestBed.configureTestingModule({
            providers: [
                PrivatteilnahmeHttpService,
                { provide: HttpClient, useValue: httpClientMock },
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
            ],
        });

        const service = TestBed.inject(PrivatteilnahmeHttpService);

        const subscription = service.loadAktuellePrivatteilnahme().subscribe();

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
