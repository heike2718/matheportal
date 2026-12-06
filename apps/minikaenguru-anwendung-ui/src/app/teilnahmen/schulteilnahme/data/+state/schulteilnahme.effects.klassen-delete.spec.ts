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

describe('SchulteilnahmeEffects: alle klassen löschen', () => {
    let context: ReturnType<typeof setupSchulteilnahmeEffectsTest>;

    const { fehler } = createSchulteilnahmeEffectsTestdaten();

    const schulkuerzel = 'S1234567';

    beforeEach(() => {
        context = setupSchulteilnahmeEffectsTest();
    });

    describe('openDialogOnAlleKlassenLoeschenRequested$', () => {
        const result: ConfirmDialogOutcome = {
            confirmed: true,
        };

        it('should open a dialog with the expected question and map to alleKlassenLoeschen when the dialog closed with true', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const promise = firstValueFrom(effects.openDialogOnAlleKlassenLoeschenRequested$);

            action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel }));
            closed$.next(result);

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }));

            expect(dialogMock.open).toHaveBeenCalledOnce();
            expect(dialogMock.open).toHaveBeenCalledWith(
                ConfirmDialogComponent,
                expect.objectContaining({
                    data: {
                        question:
                            'Möchten Sie wirklich alle Klassen dieser Schule löschen? Bereits erfasste Kinder und Lösungszettel gehen dabei verloren.',
                    } satisfies ConfirmDialogData,
                })
            );
        });

        it('should ignore the second action while the first action is not finished (exhaustMap)', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnAlleKlassenLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel }));

                expect(emittedActions).toEqual([]);
                expect(dialogMock.open).toHaveBeenCalledTimes(1);

                action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel: '7654321S' }));

                closed$.next(result);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    ConfirmDialogComponent,
                    expect.objectContaining({
                        data: {
                            question:
                                'Möchten Sie wirklich alle Klassen dieser Schule löschen? Bereits erfasste Kinder und Lösungszettel gehen dabei verloren.',
                        } satisfies ConfirmDialogData,
                    })
                );

                expect(emittedActions).toEqual([SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel })]);

                const secondClosed$ = new Subject<ConfirmDialogOutcome | undefined>();
                dialogMock.open.mockReturnValueOnce({ closed: secondClosed$ });

                action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel: '7654321S' }));

                secondClosed$.next(result);
                secondClosed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(2);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    ConfirmDialogComponent,
                    expect.objectContaining({
                        data: {
                            question:
                                'Möchten Sie wirklich alle Klassen dieser Schule löschen? Bereits erfasste Kinder und Lösungszettel gehen dabei verloren.',
                        } satisfies ConfirmDialogData,
                    })
                );

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }),
                    SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel: '7654321S' }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should open a dialog but dispatch no action when the outcome is false', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnAlleKlassenLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel }));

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
            const subscription = effects.openDialogOnAlleKlassenLoeschenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.alleKlassenLoeschenRequested({ schulkuerzel }));

                closed$.next(undefined);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('alleKlassenLoeschen$', () => {
        it('should call the httpService and map to alleKlassenGeloescht', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klassenLoeschen.mockReturnValueOnce(of(undefined));

            const promise = firstValueFrom(effects.alleKlassenLoeschen$);

            action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }));

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel }));
            expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledWith(schulkuerzel);
        });

        it('should map to alleKlassenLoeschenFailed on error', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klassenLoeschen.mockReturnValueOnce(throwError(() => fehler.http500));

            const promise = firstValueFrom(effects.alleKlassenLoeschen$);

            action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }));

            const emitted = await promise;

            expect(emitted).toEqual(
                SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error: fehler.http500 })
            );
            expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledWith(schulkuerzel);
        });

        it('should ignore actions during an active request and accept a new action after completion (exhaustMap)', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<void>();
            const httpSecond$ = new Subject<void>();

            httpServiceMock.klassenLoeschen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.alleKlassenLoeschen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }));

                expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledTimes(1);
                expect(httpServiceMock.klassenLoeschen).toHaveBeenNthCalledWith(1, schulkuerzel);
                expect(emittedActions).toEqual([]);

                action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel: '7654321S' }));

                expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);

                httpFirst$.next(undefined);
                httpFirst$.complete();

                expect(emittedActions).toEqual([SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel })]);
                expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledTimes(1);

                action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel: '7654321S' }));

                expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klassenLoeschen).toHaveBeenNthCalledWith(2, '7654321S');

                httpSecond$.next(undefined);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel }),
                    SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: '7654321S' }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should keep the effects stream alive after an error occurred', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<void>();
            const httpSecond$ = new Subject<void>();

            httpServiceMock.klassenLoeschen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.alleKlassenLoeschen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel }));

                httpFirst$.error(fehler.http500);

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error: fehler.http500 }),
                ]);

                action$.next(SchulteilnahmeActions.alleKlassenLoeschen({ schulkuerzel: '7654321S' }));

                expect(httpServiceMock.klassenLoeschen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klassenLoeschen).toHaveBeenLastCalledWith('7654321S');

                httpSecond$.next(undefined);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error: fehler.http500 }),
                    SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel: '7654321S' }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('alleKlassenLoeschenFailed$', () => {
        it('should be configured not to dispatch actions', () => {
            const metadata = getEffectsMetadata(context.effects);

            expect(metadata.alleKlassenLoeschenFailed$?.dispatch).toBe(false);
        });

        it('should not show a message when http-status is 401', async () => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.alleKlassenLoeschenFailed$);

            action$.next(SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error: fehler.http401 }));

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

            const promise = firstValueFrom(effects.alleKlassenLoeschenFailed$);

            action$.next(SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error }));

            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(message);
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });
    });
});
