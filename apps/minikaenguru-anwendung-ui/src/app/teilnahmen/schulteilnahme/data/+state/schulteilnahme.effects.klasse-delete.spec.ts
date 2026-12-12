import { ConfirmDialogData, ConfirmDialogOutcome } from '@matheportal/shared-components-model';
import { createSchulteilnahmeEffectsTestdaten } from './schulteilnahme.effects.testdaten';
import { setupSchulteilnahmeEffectsTest } from './schulteilnahme.effects.testsetup';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { ConfirmDialogComponent } from '@matheportal/shared-components-ui';
import { Action } from '@ngrx/store';
import { getEffectsMetadata } from '@ngrx/effects';
import {
    CONFLICT_FALLBACK_FEHLERMELDUNG,
    NOT_FOUND_FEHLERMELDUNG,
    TECHNISCHER_FEHLER_FEHLERMELDUNG,
} from '@matheportal/shared-model';
import { selectAusgewaehlteKlasse, selectTeilnahme } from './schulteilnahme.selectors';
import { initialSchulteilnahmeState, schulteilnahmeFeature, SchulteilnahmeState } from './schulteilnahme.reducer';

describe('SchulteilnahmeEffects: klasse löschen', () => {
    let context: ReturnType<typeof setupSchulteilnahmeEffectsTest>;

    const { teilnahme, klassen, klassenAndereSchule, fuchsklasseDetails, tuxklasseDetails, fehler } =
        createSchulteilnahmeEffectsTestdaten();

    const schulkuerzel = 'S1234567';
    const klasseId = 'abcdef';

    beforeEach(() => {
        context = setupSchulteilnahmeEffectsTest();
    });

    afterEach(() => {
        context.store.resetSelectors();
    });

    describe('openDialogOnKlasseLoeschenRequested$', () => {
        const result: ConfirmDialogOutcome = {
            confirmed: true,
        };

        it('should open a dialog with the expected question and map to klasseLoeschen when klasse has kinder and the dialog closed with true', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const promise = firstValueFrom(effects.openDialogOnKlasseLoeschenRequested$);

            action$.next(
                SchulteilnahmeActions.klasseLoeschenRequested({
                    klasse: { ...klassen[0], anzahlKinder: 2, anzahlLoesungszettel: 2 },
                })
            );
            closed$.next(result);

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }));

            expect(dialogMock.open).toHaveBeenCalledOnce();
            expect(dialogMock.open).toHaveBeenCalledWith(
                ConfirmDialogComponent,
                expect.objectContaining({
                    data: {
                        question: 'Möchten Sie die Klasse und alle Kinder dieser Klasse wirklich löschen?',
                    } satisfies ConfirmDialogData,
                })
            );
        });

        it('should open a dialog with the expected question and map to klasseLoeschen when klasse does not have kinder and the dialog closed with true', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const promise = firstValueFrom(effects.openDialogOnKlasseLoeschenRequested$);

            action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassenAndereSchule[0] }));
            closed$.next(result);

            const emitted = await promise;

            expect(emitted).toEqual(
                SchulteilnahmeActions.klasseLoeschen({ schulkuerzel: '7654321S', klasseId: '987654' })
            );

            expect(dialogMock.open).toHaveBeenCalledOnce();
            expect(dialogMock.open).toHaveBeenCalledWith(
                ConfirmDialogComponent,
                expect.objectContaining({
                    data: {
                        question: 'Möchten Sie die Klasse wirklich löschen?',
                    } satisfies ConfirmDialogData,
                })
            );
        });

        it('should ignore the second action while the first action is not finished (exhaustMap)', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassen[0] }));

                expect(emittedActions).toEqual([]);
                expect(dialogMock.open).toHaveBeenCalledTimes(1);

                action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassenAndereSchule[0] }));

                closed$.next(result);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    ConfirmDialogComponent,
                    expect.objectContaining({
                        data: {
                            question: 'Möchten Sie die Klasse wirklich löschen?',
                        } satisfies ConfirmDialogData,
                    })
                );

                expect(emittedActions).toEqual([SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId })]);

                const secondClosed$ = new Subject<ConfirmDialogOutcome | undefined>();
                dialogMock.open.mockReturnValueOnce({ closed: secondClosed$ });

                action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassenAndereSchule[0] }));

                secondClosed$.next(result);
                secondClosed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(2);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    ConfirmDialogComponent,
                    expect.objectContaining({
                        data: {
                            question: 'Möchten Sie die Klasse wirklich löschen?',
                        } satisfies ConfirmDialogData,
                    })
                );

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }),
                    SchulteilnahmeActions.klasseLoeschen({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should open a dialog but dispatch no action when the outcome is false', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassen[0] }));

                closed$.next({ ...result, confirmed: false });
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should open a dialog but dispatch no action when the outcome is undefined', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseLoeschenRequested({ klasse: klassen[0] }));

                closed$.next(undefined);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('klasseLoeschen$', () => {
        it('should call the httpService and map to klasseGeloescht', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klasseLoeschen.mockReturnValueOnce(of(undefined));

            const promise = firstValueFrom(effects.klasseLoeschen$);

            action$.next(SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }));

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));
            expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledWith(schulkuerzel, klasseId);
        });

        it('should map to klasseLoeschenFailed on error', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klasseLoeschen.mockReturnValueOnce(throwError(() => fehler.http500));

            const promise = firstValueFrom(effects.klasseLoeschen$);

            action$.next(SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }));

            const emitted = await promise;

            expect(emitted).toEqual(
                SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error: fehler.http500 })
            );
            expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledWith(schulkuerzel, klasseId);
        });

        it('should ignore actions during an active request and accept a new action after completion (exhaustMap)', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<void>();
            const httpSecond$ = new Subject<void>();

            httpServiceMock.klasseLoeschen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseLoeschen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }));

                expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledTimes(1);
                expect(httpServiceMock.klasseLoeschen).toHaveBeenNthCalledWith(1, schulkuerzel, klasseId);
                expect(emittedActions).toEqual([]);

                action$.next(
                    SchulteilnahmeActions.klasseLoeschen({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    })
                );

                expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);

                httpFirst$.next(undefined);
                httpFirst$.complete();

                expect(emittedActions).toEqual([SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId })]);
                expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledTimes(1);

                action$.next(
                    SchulteilnahmeActions.klasseLoeschen({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    })
                );

                expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klasseLoeschen).toHaveBeenNthCalledWith(2, '7654321S', '987654');

                httpSecond$.next(undefined);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }),
                    SchulteilnahmeActions.klasseGeloescht({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should keep the effects stream alive after an error occurred', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<void>();
            const httpSecond$ = new Subject<void>();

            httpServiceMock.klasseLoeschen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseLoeschen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseLoeschen({ schulkuerzel, klasseId }));

                httpFirst$.error(fehler.http500);

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error: fehler.http500 }),
                ]);

                action$.next(
                    SchulteilnahmeActions.klasseLoeschen({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    })
                );

                expect(httpServiceMock.klasseLoeschen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klasseLoeschen).toHaveBeenLastCalledWith('7654321S', '987654');

                httpSecond$.next(undefined);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error: fehler.http500 }),
                    SchulteilnahmeActions.klasseGeloescht({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                    }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('navigateOnKlasseGeloescht$', () => {
        it('should be configured not to dispatch actions', () => {
            const metadata = getEffectsMetadata(context.effects);

            expect(metadata.navigateOnKlasseGeloescht$?.dispatch).toBe(false);
        });

        it('should navigate when the teilnahme matches and no class is selected', async () => {
            const { action$, effects, store, routerMock } = context;

            store.overrideSelector(selectTeilnahme, teilnahme);
            store.overrideSelector(selectAusgewaehlteKlasse, undefined);

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                action$.next(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));

                expect(routerMock.navigate).toHaveBeenCalledOnce();
                expect(routerMock.navigate).toHaveBeenCalledWith([
                    '/',
                    'minikaenguru-anwendung',
                    'lehrperson',
                    'schule',
                    schulkuerzel,
                    'teilnahme',
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should not navigate when no teilnahme is loaded', () => {
            const { action$, effects, store, routerMock } = context;

            store.overrideSelector(selectTeilnahme, undefined);
            store.overrideSelector(selectAusgewaehlteKlasse, undefined);

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                action$.next(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));

                expect(routerMock.navigate).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should not navigate when the teilnahme belongs to another school', () => {
            const { action$, effects, store, routerMock } = context;

            store.overrideSelector(selectTeilnahme, {
                ...teilnahme,
                schule: { ...teilnahme.schule, kuerzel: '7654321S' },
            });
            store.overrideSelector(selectAusgewaehlteKlasse, undefined);

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                action$.next(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));

                expect(routerMock.navigate).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should not navigate while the deleted class is still selected', () => {
            const { action$, effects, store, routerMock } = context;

            store.overrideSelector(selectTeilnahme, teilnahme);
            store.overrideSelector(selectAusgewaehlteKlasse, fuchsklasseDetails);

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                action$.next(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));

                expect(routerMock.navigate).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should not navigate when another class is selected', () => {
            const { action$, effects, store, routerMock } = context;

            store.overrideSelector(selectTeilnahme, teilnahme);
            store.overrideSelector(selectAusgewaehlteKlasse, tuxklasseDetails);

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                action$.next(SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId }));

                expect(routerMock.navigate).not.toHaveBeenCalled();
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should navigate after the reducer has processed deletion of the selected class (regression)', () => {
            const { action$, effects, store, routerMock } = context;

            const previousState: SchulteilnahmeState = {
                teilnahme,
                anmeldendePersonLoadState: 'not-loaded',
                teilnahmeLoadState: 'loaded',
                klassen,
                klassenLoadState: 'loaded',
                klasseDetailsLoadState: 'loaded',
                ausgewaehlteKlasse: fuchsklasseDetails,
            };

            store.setState({
                [schulteilnahmeFeature.name]: previousState,
            });

            const subscription = effects.navigateOnKlasseGeloescht$.subscribe();

            try {
                const action = SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId });
                const nextState = schulteilnahmeFeature.reducer(previousState, action);

                expect(nextState.ausgewaehlteKlasse).toBeUndefined();
                expect(nextState.klasseDetailsLoadState).toBe('not-loaded');

                // NgRx aktualisiert den Store, bevor Effects die Action erhalten.
                store.setState({
                    [schulteilnahmeFeature.name]: nextState,
                });
                action$.next(action);

                expect(routerMock.navigate).toHaveBeenCalledOnce();
                expect(routerMock.navigate).toHaveBeenCalledWith([
                    '/',
                    'minikaenguru-anwendung',
                    'lehrperson',
                    'schule',
                    schulkuerzel,
                    'teilnahme',
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('klasseLoeschenFailed$', () => {
        it('should be configured not to dispatch actions', () => {
            const metadata = getEffectsMetadata(context.effects);

            expect(metadata.klasseLoeschenFailed$?.dispatch).toBe(false);
        });

        it('should not show a message when http-status is 401', async () => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseLoeschenFailed$);

            action$.next(SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error: fehler.http401 }));

            await promise;

            expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });

        it.each([
            {
                name: 'bad request',
                error: fehler.http400,
                message: 'Ihre Eingaben enthalten ungültige Zeichen. Bitte überprüfen Sie diese.',
            },
            {
                name: 'forbidden',
                error: fehler.http403,
                message: 'Sie haben leider keine Berechtigung für diese Aktion.',
            },
            { name: 'not found', error: fehler.http404, message: NOT_FOUND_FEHLERMELDUNG },
            { name: 'conflict', error: fehler.http409, message: CONFLICT_FALLBACK_FEHLERMELDUNG },
            { name: 'server error', error: fehler.http500, message: TECHNISCHER_FEHLER_FEHLERMELDUNG },
            { name: 'unexpected', error: fehler.unexpected, message: TECHNISCHER_FEHLER_FEHLERMELDUNG },
        ])('should show an error when error is $name', async ({ error, message }) => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseLoeschenFailed$);

            action$.next(SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error }));

            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(message);
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });
    });
});
