import { BehaviorSubject, Observable, Subject, finalize, firstValueFrom, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { MkaAuthorizationEffects } from './mka-authorization.effects';
import { TestBed } from '@angular/core/testing';
import { Action, Store } from '@ngrx/store';
import { MESSAGE_PUBLISHER } from '@matheportal/error-handling-api';
import { User } from '@matheportal/auth-model';
import { fromMkaAuthorization } from './mka-authorization.selectors';
import { AuthorizationLoadState, MINIKAENGURU_BERECHTIGUNGSTYP } from '../../authorization-model';
import { MkaAuthorizationActions } from './mka-authorization.actions';
import { MkaAuthorizationHttpService } from '../mka-authorization-http.service';
import { HttpErrorResponse } from '@angular/common/http';
import { PortalSessionFacade, sessionState } from '@matheportal/auth-api';
import { MkaAuthorizationFacade } from '../../authorization-api/mka-authorization.facade';
import { MinikaenguruEinstiegActions } from '../../../ablaufsteuerung/minikaenguru-einstieg.actions';
import { ensureWettbewerbGeladen } from '../../../wettbewerb/api/wettbewerb-store.events';
import { Router } from '@angular/router';
import * as sharedUtils from '@matheportal/shared-utils';

describe('MkaAuthorizationEffects tests', () => {
    let action$: Subject<Action>;
    let effects: MkaAuthorizationEffects;
    let store: MockStore;

    let authLoadStateSubject: Subject<AuthorizationLoadState>;
    let berechtigungstypSubject: Subject<MINIKAENGURU_BERECHTIGUNGSTYP>;

    const onFinalize = vi.fn();

    let routerMock: { navigate: ReturnType<typeof vi.fn> };

    const httpServiceMock = {
        loadMkaAuthorization: vi.fn(),
    };

    const messagePublisherMock = {
        publishWarning: vi.fn(),
        publishError: vi.fn(),
    };

    const portalSessionFacadeMock = {
        synchronizeUser: vi.fn(),
    };

    let mkaAuthFacadeMock: {
        authorizationLoadState$: Observable<AuthorizationLoadState>;
        berechtigungstyp$: Observable<MINIKAENGURU_BERECHTIGUNGSTYP>;
    };

    beforeEach(() => {
        vi.resetAllMocks();
        action$ = new Subject<Action>();

        authLoadStateSubject = new BehaviorSubject<AuthorizationLoadState>('not-loaded');
        berechtigungstypSubject = new BehaviorSubject<MINIKAENGURU_BERECHTIGUNGSTYP>(
            MINIKAENGURU_BERECHTIGUNGSTYP.none
        );

        routerMock = {
            navigate: vi.fn(),
        };

        mkaAuthFacadeMock = {
            authorizationLoadState$: authLoadStateSubject.asObservable().pipe(finalize(onFinalize)),
            berechtigungstyp$: berechtigungstypSubject.asObservable(),
        };

        TestBed.configureTestingModule({
            providers: [
                provideMockStore(),
                MkaAuthorizationEffects,
                provideMockActions(() => action$),
                { provide: Router, useValue: routerMock },
                {
                    provide: MESSAGE_PUBLISHER,
                    useValue: messagePublisherMock,
                },
                {
                    provide: PortalSessionFacade,
                    useValue: portalSessionFacadeMock,
                },
                {
                    provide: MkaAuthorizationHttpService,
                    useValue: httpServiceMock,
                },
                {
                    provide: MkaAuthorizationFacade,
                    useValue: mkaAuthFacadeMock,
                },
            ],
        });

        effects = TestBed.inject(MkaAuthorizationEffects);
        store = TestBed.inject(Store) as MockStore;
    });

    describe('navigateOnRootEinstiegRequested$', () => {
        it('should navigate to durchfuehrungsart when MINIKAENGURU_BERECHTIGUNGSTYP.none', async () => {
            const promise = firstValueFrom(effects.navigateOnRootEinstiegRequested$);

            action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

            authLoadStateSubject.next('loaded');

            await promise;

            expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'minikaenguru-anwendung', 'durchfuehrungsart']);
        });

        it('should navigate to lehrperson when MINIKAENGURU_BERECHTIGUNGSTYP.schule', async () => {
            const promise = firstValueFrom(effects.navigateOnRootEinstiegRequested$);

            action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

            berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.schule);
            authLoadStateSubject.next('loaded');

            await promise;

            expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'minikaenguru-anwendung', 'lehrperson']);
        });

        it('should navigate to privatperson when MINIKAENGURU_BERECHTIGUNGSTYP.privat', async () => {
            const promise = firstValueFrom(effects.navigateOnRootEinstiegRequested$);

            action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

            berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.privat);
            authLoadStateSubject.next('loaded');

            await promise;

            expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'minikaenguru-anwendung', 'privatperson']);
        });
        it('does not navigate again when berechtigungstyp changes but keep the effect listening', async () => {
            const subscription = effects.navigateOnRootEinstiegRequested$.subscribe();

            try {
                action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

                berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.schule);
                authLoadStateSubject.next('loaded');

                berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.privat);
                authLoadStateSubject.next('loaded');

                expect(routerMock.navigate).toHaveBeenCalledTimes(1);
                expect(routerMock.navigate).toHaveBeenLastCalledWith(['/', 'minikaenguru-anwendung', 'lehrperson']);

                action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

                expect(routerMock.navigate).toHaveBeenCalledTimes(2);
                expect(routerMock.navigate).toHaveBeenLastCalledWith(['/', 'minikaenguru-anwendung', 'privatperson']);
            } finally {
                subscription.unsubscribe();
            }
        });
        it('should cancel the pending root entry when a new root entry is requested (switchMap)', async () => {
            const subscription = effects.navigateOnRootEinstiegRequested$.subscribe();

            try {
                // switchMap erstellt eine innere subscription A
                action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());
                berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.schule);

                // switchMap wartet auf den authLoadState, onFinalize wurde noch nicht aufgerufen
                expect(onFinalize).not.toHaveBeenCalled();

                // neue action: switchMap beendet A und erstellt eine neue innere subscription B
                action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

                // subscription A wurde beendet
                expect(onFinalize).toHaveBeenCalledTimes(1);

                berechtigungstypSubject.next(MINIKAENGURU_BERECHTIGUNGSTYP.privat);

                // B verarbeitet loaded mit take(1) und navigiert
                authLoadStateSubject.next('loaded');

                expect(routerMock.navigate).toHaveBeenCalledTimes(1);
                expect(routerMock.navigate).toHaveBeenLastCalledWith(['/', 'minikaenguru-anwendung', 'privatperson']);
                expect(onFinalize).toHaveBeenCalledTimes(2);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('ensureWettbewerbLoadedOnRootEinstiegRequested$', () => {
        it('should map to ensureWettbewerbGeladen', async () => {
            const promise = firstValueFrom(effects.ensureWettbewerbLoadedOnRootEinstiegRequested$);

            action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

            const emitted = await promise;

            expect(emitted).toEqual(ensureWettbewerbGeladen());
        });
    });

    describe('ensureAuthorizationOnRootEinstiegRequested$', () => {
        it('should map to ensureMkaAuthorizationLoaded', async () => {
            const promise = firstValueFrom(effects.ensureAuthorizationOnRootEinstiegRequested$);

            action$.next(MinikaenguruEinstiegActions.rootEinstiegRequested());

            const emitted = await promise;

            expect(emitted).toEqual(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());
        });
    });

    describe('ensureMkaAuthorizationLoaded$', () => {
        it('should map to loadMkaAuthorization when the session is already loaded', async () => {
            store.overrideSelector(sessionState, 'loaded');
            store.refreshState();

            const promise = firstValueFrom(effects.ensureMkaAuthorizationLoaded$);

            action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

            const emitted = await promise;

            expect(emitted).toEqual(MkaAuthorizationActions.loadMkaAuthorization());
            expect(httpServiceMock.loadMkaAuthorization).not.toHaveBeenCalled();
        });

        it('should wait for the session to become loaded without requiring another action', () => {
            const sessionStateSelector = store.overrideSelector(sessionState, 'not-loaded');
            store.refreshState();

            const emittedActions: Action[] = [];
            const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                expect(emittedActions).toEqual([]);

                // Die Änderung des Session-State muss den wartenden Auftrag fortsetzen.
                sessionStateSelector.setResult('loaded');
                store.refreshState();

                expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);
                expect(httpServiceMock.loadMkaAuthorization).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it.each(['unauthorized', 'technical-error'] as const)(
            'should finish the current request without emitting when the session has load state %s',
            loadState => {
                const sessionStateSelector = store.overrideSelector(sessionState, loadState);
                store.refreshState();

                const emittedActions: Action[] = [];
                const onError = vi.fn();
                const onComplete = vi.fn();

                const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe({
                    next: action => emittedActions.push(action),
                    error: onError,
                    complete: onComplete,
                });

                try {
                    action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                    expect(emittedActions).toEqual([]);
                    expect(onError).not.toHaveBeenCalled();
                    expect(onComplete).not.toHaveBeenCalled();
                    expect(subscription.closed).toBe(false);

                    // Der vorherige Auftrag ist abgeschlossen und wartet nicht weiter.
                    sessionStateSelector.setResult('loaded');
                    store.refreshState();

                    expect(emittedActions).toEqual([]);

                    // Der äußere Effect verarbeitet weiterhin neue Aufträge.
                    action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                    expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);
                    expect(onError).not.toHaveBeenCalled();
                    expect(onComplete).not.toHaveBeenCalled();
                    expect(subscription.closed).toBe(false);
                } finally {
                    subscription.unsubscribe();
                }
            }
        );

        it.each(['unauthorized', 'technical-error'] as const)(
            'should finish a pending request without emitting when the session becomes %s',
            loadState => {
                const sessionStateSelector = store.overrideSelector(sessionState, 'not-loaded');
                store.refreshState();

                const emittedActions: Action[] = [];
                const onError = vi.fn();
                const onComplete = vi.fn();

                const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe({
                    next: action => emittedActions.push(action),
                    error: onError,
                    complete: onComplete,
                });

                try {
                    action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                    expect(emittedActions).toEqual([]);

                    sessionStateSelector.setResult(loadState);
                    store.refreshState();

                    expect(emittedActions).toEqual([]);
                    expect(onError).not.toHaveBeenCalled();
                    expect(onComplete).not.toHaveBeenCalled();
                    expect(subscription.closed).toBe(false);

                    // Ein Fehler beendet das innere Warten.
                    // Ein späteres loaded darf den alten Auftrag nicht wiederbeleben.
                    sessionStateSelector.setResult('loaded');
                    store.refreshState();

                    expect(emittedActions).toEqual([]);

                    action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                    expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);
                    expect(onError).not.toHaveBeenCalled();
                    expect(onComplete).not.toHaveBeenCalled();
                    expect(subscription.closed).toBe(false);
                } finally {
                    subscription.unsubscribe();
                }
            }
        );

        it('should ignore further commands while waiting for the session (exhaustMap)', () => {
            const sessionStateSelector = store.overrideSelector(sessionState, 'not-loaded');
            store.refreshState();

            const selectSpy = vi.spyOn(store, 'select');
            const emittedActions: Action[] = [];

            const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                expect(selectSpy).toHaveBeenCalledTimes(1);
                expect(selectSpy).toHaveBeenCalledWith(sessionState);
                expect(emittedActions).toEqual([]);

                // Weitere Commands dürfen das laufende Warten weder ersetzen
                // noch zusätzliche wartende Aufträge erzeugen.
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                expect(selectSpy).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);

                sessionStateSelector.setResult('loaded');
                store.refreshState();

                expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);
                expect(selectSpy).toHaveBeenCalledTimes(1);

                // Nach Abschluss kann ein neuer Auftrag verarbeitet werden.
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                expect(selectSpy).toHaveBeenCalledTimes(2);
                expect(emittedActions).toEqual([
                    MkaAuthorizationActions.loadMkaAuthorization(),
                    MkaAuthorizationActions.loadMkaAuthorization(),
                ]);
            } finally {
                subscription.unsubscribe();
                selectSpy.mockRestore();
            }
        });

        it('should stop observing the session after success and keep the effect stream alive', () => {
            const sessionStateSelector = store.overrideSelector(sessionState, 'not-loaded');
            store.refreshState();

            const emittedActions: Action[] = [];
            const onError = vi.fn();
            const onComplete = vi.fn();

            const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe({
                next: action => emittedActions.push(action),
                error: onError,
                complete: onComplete,
            });

            try {
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                sessionStateSelector.setResult('loaded');
                store.refreshState();

                expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);
                expect(onComplete).not.toHaveBeenCalled();
                expect(subscription.closed).toBe(false);

                // Weitere State-Änderungen allein dürfen keine Folgeaction erzeugen.
                sessionStateSelector.setResult('unauthorized');
                store.refreshState();

                sessionStateSelector.setResult('loaded');
                store.refreshState();

                expect(emittedActions).toEqual([MkaAuthorizationActions.loadMkaAuthorization()]);

                // Dieselbe Subscription muss weitere Commands verarbeiten.
                // Ein take(1) im äußeren Stream würde dies verhindern.
                action$.next(MkaAuthorizationActions.ensureMkaAuthorizationLoaded());

                expect(emittedActions).toEqual([
                    MkaAuthorizationActions.loadMkaAuthorization(),
                    MkaAuthorizationActions.loadMkaAuthorization(),
                ]);
                expect(onError).not.toHaveBeenCalled();
                expect(onComplete).not.toHaveBeenCalled();
                expect(subscription.closed).toBe(false);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should ignore unrelated actions and session changes without an ensure command', () => {
            const sessionStateSelector = store.overrideSelector(sessionState, 'not-loaded');
            store.refreshState();

            const emittedActions: Action[] = [];
            const subscription = effects.ensureMkaAuthorizationLoaded$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(MkaAuthorizationActions.loadMkaAuthorization());

                sessionStateSelector.setResult('loaded');
                store.refreshState();

                action$.next(MkaAuthorizationActions.loadMkaAuthorization());

                expect(emittedActions).toEqual([]);
                expect(httpServiceMock.loadMkaAuthorization).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('loadMkaAuthorization$ tests', () => {
        it('should call the httpService and map to mkaAuthorizationLoaded when not-loaded and http request OK', async () => {
            const user: User = {
                anonym: false,
                fullName: 'Ada',
                berechtigungen: ['STANDARD'],
            };

            const authorizationLoadState: AuthorizationLoadState = 'not-loaded';

            store.overrideSelector(fromMkaAuthorization.authorizationLoadState, authorizationLoadState);
            store.refreshState();

            httpServiceMock.loadMkaAuthorization.mockReturnValue(of(user));

            const promise = firstValueFrom(effects.loadMkaAuthorization$);

            action$.next(MkaAuthorizationActions.loadMkaAuthorization());
            const emitted = await promise;

            expect(emitted).toEqual(MkaAuthorizationActions.mkaAuthorizationLoaded({ user: user }));
            expect(httpServiceMock.loadMkaAuthorization).toHaveBeenCalledTimes(1);
        });

        it('should not load authorization when already loaded', () => {
            store.overrideSelector(fromMkaAuthorization.authorizationLoadState, 'loaded');
            store.refreshState();

            const emitted = vi.fn();
            const subscription = effects.loadMkaAuthorization$.subscribe(emitted);

            try {
                action$.next(MkaAuthorizationActions.loadMkaAuthorization());

                expect(httpServiceMock.loadMkaAuthorization).not.toHaveBeenCalled();
                expect(emitted).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should not load authorization when failed', () => {
            store.overrideSelector(fromMkaAuthorization.authorizationLoadState, 'failed');
            store.refreshState();

            const emitted = vi.fn();
            const subscription = effects.loadMkaAuthorization$.subscribe(emitted);

            action$.next(MkaAuthorizationActions.loadMkaAuthorization());

            expect(httpServiceMock.loadMkaAuthorization).not.toHaveBeenCalled();
            expect(emitted).not.toHaveBeenCalled();

            subscription.unsubscribe();
        });

        it('should call httpService and map to failed when returns HttpError', async () => {
            const authorizationLoadState: AuthorizationLoadState = 'not-loaded';
            store.overrideSelector(fromMkaAuthorization.authorizationLoadState, authorizationLoadState);
            store.refreshState();

            const httpServerErrorResponse = new HttpErrorResponse({
                status: 500,
                statusText: 'Internal Server Error',
                error: 'boom',
                url: '/authurls/login',
            });

            httpServiceMock.loadMkaAuthorization.mockReturnValue(throwError(() => httpServerErrorResponse));

            const promise = firstValueFrom(effects.loadMkaAuthorization$);

            action$.next(MkaAuthorizationActions.loadMkaAuthorization());
            const emitted = await promise;

            expect(emitted).toEqual(
                MkaAuthorizationActions.loadMkaAuthorizationFailed({ error: httpServerErrorResponse })
            );
            expect(httpServiceMock.loadMkaAuthorization).toHaveBeenCalledTimes(1);
        });
    });

    describe('mkaAuthorizationLoaded$', () => {
        it('synchronizes the user when mkaAuthorizationLoaded', async () => {
            const user: User = {
                anonym: false,
                fullName: 'Full Name',
                berechtigungen: ['STANDARD', 'PRIVAT'],
            };

            const promise = firstValueFrom(effects.mkaAuthorizationLoaded$);

            action$.next(MkaAuthorizationActions.mkaAuthorizationLoaded({ user: user }));
            await promise;

            expect(portalSessionFacadeMock.synchronizeUser).toHaveBeenCalledTimes(1);
            expect(portalSessionFacadeMock.synchronizeUser).toHaveBeenCalledWith(user);
        });
    });

    describe('loadMkaAuthorizationFailed$', () => {
        it('publishes an error when loadMkaAuthorizationFailed with httpStatus 0', async () => {
            const httpError: HttpErrorResponse = new HttpErrorResponse({
                status: 0,
                statusText: 'spielt keine Rolle',
            });

            const expectedMessage =
                'Es konnte keine Antwort vom Server empfangen werden. Bitte prüfen Sie Ihre Internetverbindung. Falls Sie gerade Daten geändert haben, prüfen Sie vor einem erneuten Versuch, ob Ihre Änderungen übernommen wurden.';

            const promise = firstValueFrom(effects.loadMkaAuthorizationFailed$);

            action$.next(MkaAuthorizationActions.loadMkaAuthorizationFailed({ error: httpError }));
            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledTimes(1);
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(expectedMessage);
        });

        it('publishes an error when loadMkaAuthorizationFailed with httpStatus 404', async () => {
            const httpError: HttpErrorResponse = new HttpErrorResponse({
                status: 404,
                statusText: 'spielt keine Rolle',
            });

            const expetedMessage =
                'Die angeforderten Daten wurden nicht gefunden. ' +
                'Möglicherweise wurden sie inzwischen von einer anderen berechtigten Person gelöscht.';

            const promise = firstValueFrom(effects.loadMkaAuthorizationFailed$);

            action$.next(MkaAuthorizationActions.loadMkaAuthorizationFailed({ error: httpError }));
            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledTimes(1);
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(expetedMessage);
        });
    });
});
