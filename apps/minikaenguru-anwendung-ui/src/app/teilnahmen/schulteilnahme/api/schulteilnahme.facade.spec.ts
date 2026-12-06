import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { SchulteilnahmeFacade } from './schulteilnahme.facade';
import {
    selectAktuelleTeilnahmeLoaded,
    selectAngemeldet,
    selectTeilnahme,
    selectTeilnahmeLoadState,
} from '../data/+state/schulteilnahme.selectors';
import { SchulteilnahmeActions } from '../data/+state/schulteilnahme.actions';
import { Klasse, Schulteilnahme } from '../model/schulteilnahme.model';
import { Schule } from '../../../core/model/schulkatalog.model';

describe('TeilnahmeFacade', () => {
    const teilnahme: Schulteilnahme = {
        angemeldetAm: '27.02.2027',
        anzahlKinder: 56,
        anzahlKlassen: 2,
        anzahlLoesungszettel: 14,
        auswertungsart: 'ONLINE',
        jahr: 2027,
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

    let facade: SchulteilnahmeFacade;
    let store: MockStore;
    let dispatchSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                SchulteilnahmeFacade,
                provideMockStore({
                    initialState: {},
                    selectors: [
                        {
                            selector: selectAktuelleTeilnahmeLoaded,
                            value: false,
                        },
                        {
                            selector: selectAngemeldet,
                            value: false,
                        },
                        {
                            selector: selectTeilnahme,
                            value: undefined,
                        },
                        {
                            selector: selectTeilnahmeLoadState,
                            value: 'not-loaded',
                        },
                    ],
                }),
            ],
        });

        store = TestBed.inject(MockStore);
        facade = TestBed.inject(SchulteilnahmeFacade);

        dispatchSpy = vi.spyOn(store, 'dispatch');
    });

    afterEach(() => {
        store.resetSelectors();
        vi.restoreAllMocks();
    });

    describe('Observables', () => {
        it.each(['not-loaded', 'loaded', 'not-found', 'technical-error'] as const)(
            'should expose teilnahmeLoadState %s',
            async loadState => {
                store.overrideSelector(selectTeilnahmeLoadState, loadState);
                store.refreshState();

                const emitted = await firstValueFrom(facade.teilnahmeLoadState$);

                expect(emitted).toBe(loadState);
            }
        );
    });

    describe('Signals', () => {
        it('should update aktuelleTeilnahmeLoaded when selector result changes', () => {
            expect(facade.aktuelleTeilnahmeLoaded()).toBe(false);

            const selector = store.overrideSelector(selectAktuelleTeilnahmeLoaded, true);
            store.refreshState();

            expect(facade.aktuelleTeilnahmeLoaded()).toBe(true);

            selector.setResult(false);
            store.refreshState();

            expect(facade.aktuelleTeilnahmeLoaded()).toBe(false);
        });

        it('should update angemeldet when selector result changes', () => {
            expect(facade.angemeldet()).toBe(false);

            const selector = store.overrideSelector(selectAngemeldet, true);
            store.refreshState();

            expect(facade.angemeldet()).toBe(true);

            selector.setResult(false);
            store.refreshState();

            expect(facade.angemeldet()).toBe(false);
        });

        it('should update aktuelleTeilnahme when selector result changes', () => {
            expect(facade.aktuelleTeilnahme()).toBe(undefined);

            const selector = store.overrideSelector(selectTeilnahme, teilnahme);
            store.refreshState();

            expect(facade.aktuelleTeilnahme()).toEqual(teilnahme);

            selector.setResult(undefined);
            store.refreshState();

            expect(facade.aktuelleTeilnahme()).toBe(undefined);
        });
    });

    describe('methods', () => {
        it('should dispatch the correct action on aktuelleSchulteilnahmeVorbereiten', () => {
            const schulkuerzel = 'S1234567';
            facade.aktuelleSchulteilnahmeVorbereiten(schulkuerzel);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(
                SchulteilnahmeActions.ensureSchulteilnahmeGeladen({ schulkuerzel })
            );
        });

        it('should dispatch the correct action on klasseAusRouteErmittelt', () => {
            const klasse: Klasse = {
                name: 'Tuxklasse',
                schulkuerzel: 'S1234567',
                uuid: 'abcdef',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            };

            facade.klasseAusRouteErmittelt(klasse);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klasseAusRouteErmittelt({ klasse }));
        });

        it('should dispatch the correct action on klassenLaden', () => {
            const schulkuerzel = 'S1234567';
            facade.klassenLaden(schulkuerzel);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klassenLaden({ schulkuerzel }));
        });

        it('should dispatch the correct action on klassenNeuLaden', () => {
            const schulkuerzel = 'S1234567';
            facade.klassenNeuLaden(schulkuerzel);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klassenNeuLaden({ schulkuerzel }));
        });

        it('should dispatch the correct action on klasseAnlegenRequested', () => {
            const schulkuerzel = 'S1234567';
            facade.klasseAnlegenRequested(schulkuerzel);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel }));
        });

        it('should dispatch the correct action on klasseAusgewaehlt', () => {
            const klasse: Klasse = {
                name: 'Tuxklasse',
                schulkuerzel: 'S1234567',
                uuid: 'abcdef',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            };

            facade.klasseAusgewaehlt(klasse);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klasseAusgewaehlt({ klasse }));
        });

        it('should dispatch the correct action on klasseUmbenennenRequested', () => {
            const klasse: Klasse = {
                name: 'Tuxklasse',
                schulkuerzel: 'S1234567',
                uuid: 'abcdef',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            };

            facade.klasseUmbenennenRequested(klasse);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klasseAendernRequested({ klasse }));
        });

        it('should dispatch the correct action on klasseLoeschenRequested', () => {
            const klasse: Klasse = {
                name: 'Tuxklasse',
                schulkuerzel: 'S1234567',
                uuid: 'abcdef',
                anzahlKinder: 0,
                anzahlLoesungszettel: 0,
                version: 0,
            };

            facade.klasseLoeschenRequested(klasse);

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(SchulteilnahmeActions.klasseLoeschenRequested({ klasse }));
        });

        it('should dispatch the correct action on klasseLoeschenRequested', () => {
            facade.alleKlassenLoeschenRequested('S1234567');

            expect(dispatchSpy).toHaveBeenCalledTimes(1);
            expect(dispatchSpy).toHaveBeenCalledWith(
                SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel: 'S1234567' })
            );
        });
    });
});
