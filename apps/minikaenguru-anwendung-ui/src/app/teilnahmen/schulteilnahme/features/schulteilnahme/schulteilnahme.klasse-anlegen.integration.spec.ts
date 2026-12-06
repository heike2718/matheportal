import { Dialog } from '@angular/cdk/dialog';
import { OverlayContainer } from '@angular/cdk/overlay';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { MESSAGE_PUBLISHER } from '@matheportal/error-handling-api';
import { ERROR_MESSAGE_HANDLED_LOCALLY } from '@matheportal/feedback-contracts';
import { MINIKAENGURU_ANWENDUNG_CONFIGURATION } from '../../../../config/minikaenguru-anwendung.configuration';
import { SchulteilnahmeFacade } from '../../api/schulteilnahme.facade';
import { SchulteilnahmeEffects } from '../../data/+state/schulteilnahme.effects';
import {
    initialSchulteilnahmeState,
    schulteilnahmeFeature,
    SchulteilnahmeState,
} from '../../data/+state/schulteilnahme.reducer';
import { SchulteilnahmeHttpService } from '../../data/schulteilnahme-http.service';
import { Klasse, Schulteilnahme } from '../../model/schulteilnahme.model';
import { SchulteilnahmeComponent } from './schulteilnahme.component';

describe('Schulteilnahme: Klasse anlegen integration', () => {
    const schulkuerzel = 'S1234567';
    const apiUrl = 'https://example.test';

    function getRequiredElement<T extends Element>(root: ParentNode, selector: string): T {
        const element = root.querySelector<T>(selector);

        if (element === null) {
            throw new Error(`Element nicht gefunden: ${selector}`);
        }

        return element;
    }

    it('should create a class through the dialog and show the REST response in the class list', async () => {
        const teilnahme: Schulteilnahme = {
            angemeldetAm: '02.04.2026',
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
        };

        const klassen: Klasse[] = [
            {
                uuid: 'K-1',
                schulkuerzel,
                name: 'Fuchsklasse',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            },
            {
                uuid: 'K-2',
                schulkuerzel,
                name: 'Tuxklasse',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            },
        ];

        const neueKlasse: Klasse = {
            uuid: 'K-3',
            schulkuerzel,
            name: 'Luchsklasse',
            anzahlKinder: 0,
            anzahlLoesungszettel: 0,
            version: 0,
        };

        const previousState: SchulteilnahmeState = {
            ...initialSchulteilnahmeState,
            teilnahme,
            teilnahmeLoadState: 'loaded',
            anmeldendePersonLoadState: 'loaded',
            klassen,
            klassenLoadState: 'loaded',
        };

        const messagePublisherMock = {
            publishWarning: vi.fn(),
            publishError: vi.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [SchulteilnahmeComponent],
            providers: [
                provideRouter([
                    {
                        path: 'teilnahme',
                        component: SchulteilnahmeComponent,
                    },
                ]),
                provideStore(),
                provideState(schulteilnahmeFeature.name, schulteilnahmeFeature.reducer, {
                    initialState: previousState,
                }),
                provideEffects(SchulteilnahmeEffects),
                SchulteilnahmeFacade,
                SchulteilnahmeHttpService,
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: MINIKAENGURU_ANWENDUNG_CONFIGURATION,
                    useValue: { apiUrl },
                },
                {
                    provide: MESSAGE_PUBLISHER,
                    useValue: messagePublisherMock,
                },
            ],
        }).compileComponents();

        const store = TestBed.inject(Store);
        const httpController = TestBed.inject(HttpTestingController);
        const dialog = TestBed.inject(Dialog);
        const overlayContainer = TestBed.inject(OverlayContainer);
        const harness = await RouterTestingHarness.create();

        try {
            await harness.navigateByUrl('/teilnahme', SchulteilnahmeComponent);
            await harness.fixture.whenStable();
            harness.detectChanges();

            const page = harness.routeNativeElement;

            if (page === null) {
                throw new Error('Die Schulteilnahme wurde nicht gerendert.');
            }

            expect(page.querySelectorAll('mka-klasse-card')).toHaveLength(2);

            getRequiredElement<HTMLButtonElement>(page, '[data-testid="btn-neue-klasse"]').click();

            await harness.fixture.whenStable();

            const overlay = overlayContainer.getContainerElement();
            const nameInput = getRequiredElement<HTMLInputElement>(overlay, 'input[formControlName="name"]');

            expect(dialog.openDialogs).toHaveLength(1);
            expect(nameInput.value).toBe('');

            nameInput.value = neueKlasse.name;
            nameInput.dispatchEvent(new Event('input', { bubbles: true }));

            await harness.fixture.whenStable();

            getRequiredElement<HTMLFormElement>(overlay, 'form').dispatchEvent(
                new Event('submit', { bubbles: true, cancelable: true })
            );

            const request = httpController.expectOne({
                method: 'POST',
                url: `${apiUrl}/api/schulen/${schulkuerzel}/klassen`,
            });

            expect(request.request.body).toEqual({
                name: 'Luchsklasse',
                version: 0,
            });
            expect(request.request.withCredentials).toBe(true);
            expect(request.request.context.get(ERROR_MESSAGE_HANDLED_LOCALLY)).toBe(true);

            const stateBeforeResponse = await firstValueFrom(
                store.select(schulteilnahmeFeature.selectMKASchulteilnahmeState)
            );

            expect(stateBeforeResponse).toBe(previousState);

            request.flush(neueKlasse, {
                status: 201,
                statusText: 'Created',
            });

            await harness.fixture.whenStable();
            harness.detectChanges();

            const state = await firstValueFrom(store.select(schulteilnahmeFeature.selectMKASchulteilnahmeState));

            expect(state).toEqual({
                ...previousState,
                teilnahme: {
                    ...teilnahme,
                    anzahlKlassen: 3,
                },
                klassen: [...klassen, neueKlasse],
            });

            const angezeigteNamen = Array.from(page.querySelectorAll('.mka-klasse-card__name'), element =>
                element.textContent?.trim()
            );

            expect(angezeigteNamen).toEqual(['Fuchsklasse', 'Luchsklasse', 'Tuxklasse']);
            expect(dialog.openDialogs).toHaveLength(0);
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
            expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
        } finally {
            dialog.closeAll();
            httpController.verify();
        }
    });
});
