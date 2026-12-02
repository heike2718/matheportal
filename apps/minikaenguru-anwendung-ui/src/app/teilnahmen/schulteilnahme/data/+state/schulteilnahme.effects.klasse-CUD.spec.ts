import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { Klasse, KlasseDialogData, KlasseDialogResult, KlasseRequest } from '../../model/schulteilnahme.model';
import { createSchulteilnahmeEffectsTestdaten } from './schulteilnahme.effects.testdaten';
import { setupSchulteilnahmeEffectsTest } from './schulteilnahme.effects.testsetup';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { KlasseDialogComponent } from '../../features/klasse-dialog/klasse-dialog.component';
import { Action } from '@ngrx/store';
import { getEffectsMetadata } from '@ngrx/effects';
import { CONFLICT_FALLBACK_FEHLERMELDUNG, TECHNISCHER_FEHLER_FEHLERMELDUNG } from '@matheportal/shared-model';

describe('SchulteilnahmeEffects: klasse anlegen, ändern, loschen', () => {
    let context: ReturnType<typeof setupSchulteilnahmeEffectsTest>;

    const { klassen, klassenAndereSchule, fehler } = createSchulteilnahmeEffectsTestdaten();

    const schulkuerzel = 'S1234567';

    const klasseRequest: KlasseRequest = {
        name: 'Fuchsklasse',
        version: 0,
    };

    beforeEach(() => {
        context = setupSchulteilnahmeEffectsTest();
    });

    describe('openDialogOnKlasseAnlegenRequested$', () => {
        const result: KlasseDialogResult = {
            schulkuerzel,
            name: 'Fuchsklasse',
            version: 0,
        };

        it('should map to klasseAnlegen when dialog closed with result', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const promise = firstValueFrom(effects.openDialogOnKlasseAnlegenRequested$);

            action$.next(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel }));
            closed$.next(result);

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }));
            expect(dialogMock.open).toHaveBeenCalledOnce();
            expect(dialogMock.open).toHaveBeenCalledWith(
                KlasseDialogComponent,
                expect.objectContaining({
                    data: {
                        schulkuerzel: 'S1234567',
                        name: '',
                        submitButtonLabel: 'anlegen',
                        version: 0,
                    } satisfies KlasseDialogData,
                })
            );
        });

        it('should ignore the second action while the first action is not finished (exhaustMap)', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseAnlegenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel }));

                expect(emittedActions).toEqual([]);
                expect(dialogMock.open).toHaveBeenCalledTimes(1);

                action$.next(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel: '7654321S' }));

                closed$.next(result);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    KlasseDialogComponent,
                    expect.objectContaining({
                        data: {
                            schulkuerzel: 'S1234567',
                            name: '',
                            submitButtonLabel: 'anlegen',
                            version: 0,
                        } satisfies KlasseDialogData,
                    })
                );

                expect(emittedActions).toEqual([SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest })]);

                const secondClosed$ = new Subject<KlasseDialogResult | undefined>();
                dialogMock.open.mockReturnValueOnce({ closed: secondClosed$ });

                action$.next(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel: '7654321S' }));

                secondClosed$.next({ ...result, schulkuerzel: '7654321S' });
                secondClosed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(2);
                expect(dialogMock.open).toHaveBeenLastCalledWith(
                    KlasseDialogComponent,
                    expect.objectContaining({
                        data: {
                            schulkuerzel: '7654321S',
                            name: '',
                            submitButtonLabel: 'anlegen',
                            version: 0,
                        } satisfies KlasseDialogData,
                    })
                );

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }),
                    SchulteilnahmeActions.klasseAnlegen({ schulkuerzel: '7654321S', klasseRequest }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should open a dialog but dispatch no action when the dialog is cancelled', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseAnlegenRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAnlegenRequested({ schulkuerzel }));

                closed$.next(undefined);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('klasseAnlegen$', () => {
        const klasse = klassen[0];
        const klasseAndereSchule = klassenAndereSchule[0];
        const schulkuerzel2 = '7654321S';

        const klasseRequest2: KlasseRequest = {
            name: klasseAndereSchule.name,
            version: 0,
        };

        it('should call the httpService and map to klasseAngelegt', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klasseAnlegen.mockReturnValueOnce(of(klasse));

            const promise = firstValueFrom(effects.klasseAnlegen$);

            action$.next(SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }));
            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseAngelegt({ klasse }));
            expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledWith(schulkuerzel, klasseRequest);
        });

        it('should call the httpService and map to klasseAnlegenFailed on error', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.klasseAnlegen.mockReturnValueOnce(throwError(() => fehler.http500));

            const promise = firstValueFrom(effects.klasseAnlegen$);

            action$.next(SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }));
            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error: fehler.http500 }));
            expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledOnce();
            expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledWith(schulkuerzel, klasseRequest);
        });

        it('should ignore actions during an active request and accept a new action after completion (exhaustMap)', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<Klasse>();
            const httpSecond$ = new Subject<Klasse>();

            httpServiceMock.klasseAnlegen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseAnlegen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }));

                expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledTimes(1);
                expect(httpServiceMock.klasseAnlegen).toHaveBeenNthCalledWith(1, schulkuerzel, klasseRequest);
                expect(emittedActions).toEqual([]);

                action$.next(
                    SchulteilnahmeActions.klasseAnlegen({
                        schulkuerzel: schulkuerzel2,
                        klasseRequest: klasseRequest2,
                    })
                );

                expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);

                httpFirst$.next(klasse);
                httpFirst$.complete();

                expect(emittedActions).toEqual([SchulteilnahmeActions.klasseAngelegt({ klasse })]);

                // Die während des Requests eingegangene Action wird nicht nachträglich ausgeführt.
                expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledTimes(1);

                action$.next(
                    SchulteilnahmeActions.klasseAnlegen({
                        schulkuerzel: schulkuerzel2,
                        klasseRequest: klasseRequest2,
                    })
                );

                expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klasseAnlegen).toHaveBeenNthCalledWith(2, schulkuerzel2, klasseRequest2);
                expect(emittedActions).toEqual([SchulteilnahmeActions.klasseAngelegt({ klasse })]);

                httpSecond$.next(klasseAndereSchule);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAngelegt({ klasse }),
                    SchulteilnahmeActions.klasseAngelegt({ klasse: klasseAndereSchule }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should keep the effects stream alive after an error occurred', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<Klasse>();
            const httpSecond$ = new Subject<Klasse>();

            httpServiceMock.klasseAnlegen.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseAnlegen$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAnlegen({ schulkuerzel, klasseRequest }));

                httpFirst$.error(fehler.http500);

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error: fehler.http500 }),
                ]);

                action$.next(
                    SchulteilnahmeActions.klasseAnlegen({
                        schulkuerzel: schulkuerzel2,
                        klasseRequest: klasseRequest2,
                    })
                );

                expect(httpServiceMock.klasseAnlegen).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.klasseAnlegen).toHaveBeenLastCalledWith(schulkuerzel2, klasseRequest2);

                httpSecond$.next(klasseAndereSchule);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error: fehler.http500 }),
                    SchulteilnahmeActions.klasseAngelegt({ klasse: klasseAndereSchule }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('klasseAnlegenFailed$', () => {
        it('should be configured not to dispatch actions', () => {
            const metadata = getEffectsMetadata(context.effects);

            expect(metadata.klasseAnlegenFailed$?.dispatch).toBe(false);
        });

        it.each([{ status: 401, error: fehler.http401 }])(
            'should not show a message when http-status is $status',
            async ({ error }) => {
                const { action$, effects, messagePublisherMock } = context;

                const promise = firstValueFrom(effects.klasseAnlegenFailed$);

                action$.next(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error }));

                await promise;

                expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
                expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
            }
        );

        it.each([{ status: 409, error: fehler.http409, message: CONFLICT_FALLBACK_FEHLERMELDUNG }])(
            'should show a warning when http-status is $status',
            async ({ error, message }) => {
                const { action$, effects, messagePublisherMock } = context;

                const promise = firstValueFrom(effects.klasseAnlegenFailed$);

                action$.next(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error }));

                await promise;

                expect(messagePublisherMock.publishWarning).toHaveBeenCalledOnce();
                expect(messagePublisherMock.publishWarning).toHaveBeenCalledWith(message);
                expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
            }
        );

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
            { name: 'not found', error: fehler.http404, message: TECHNISCHER_FEHLER_FEHLERMELDUNG },
            { name: 'server error', error: fehler.http500, message: TECHNISCHER_FEHLER_FEHLERMELDUNG },
            { name: 'unexpected', error: fehler.unexpected, message: TECHNISCHER_FEHLER_FEHLERMELDUNG },
        ])('should show an error when error is $name', async ({ error, message }) => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseAnlegenFailed$);

            action$.next(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error }));

            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(message);
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });

        it.each([
            {
                name: 'unauthorized',
                error: fehler.http401,
                message: 'Sie haben leider keine Berechtigung für diese Aktion.',
            },
        ])('should not show an error when error is $name', async ({ error }) => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseAnlegenFailed$);

            action$.next(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error }));

            await promise;

            expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });
    });

    describe('openDialogOnKlasseAendernRequested$', () => {
        const result: KlasseDialogResult = {
            schulkuerzel,
            name: 'Fuchsklasse',
            version: 0,
        };

        it('should map to klasseAendern when dialog closed with result', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const promise = firstValueFrom(effects.openDialogOnKlasseAendernRequested$);

            action$.next(SchulteilnahmeActions.klasseAendernRequested({ klasse: klassen[0] }));
            closed$.next(result);

            const emitted = await promise;

            expect(emitted).toEqual(
                SchulteilnahmeActions.klasseAendern({ schulkuerzel, klasseId: 'abcdef', klasseRequest })
            );
            expect(dialogMock.open).toHaveBeenCalledOnce();
            expect(dialogMock.open).toHaveBeenCalledWith(
                KlasseDialogComponent,
                expect.objectContaining({
                    data: {
                        schulkuerzel: 'S1234567',
                        name: 'Fuchsklasse',
                        submitButtonLabel: 'ändern',
                        version: 0,
                    } satisfies KlasseDialogData,
                })
            );
        });

        it('should ignore the second action while the first action is not finished (exhaustMap)', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseAendernRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAendernRequested({ klasse: klassen[0] }));

                expect(emittedActions).toEqual([]);
                expect(dialogMock.open).toHaveBeenCalledTimes(1);

                action$.next(SchulteilnahmeActions.klasseAendernRequested({ klasse: klassenAndereSchule[0] }));

                closed$.next(result);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(dialogMock.open).toHaveBeenCalledWith(
                    KlasseDialogComponent,
                    expect.objectContaining({
                        data: {
                            schulkuerzel: 'S1234567',
                            name: 'Fuchsklasse',
                            submitButtonLabel: 'ändern',
                            version: 0,
                        } satisfies KlasseDialogData,
                    })
                );

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAendern({ schulkuerzel, klasseId: 'abcdef', klasseRequest }),
                ]);

                const secondClosed$ = new Subject<KlasseDialogResult | undefined>();
                dialogMock.open.mockReturnValueOnce({ closed: secondClosed$ });

                action$.next(SchulteilnahmeActions.klasseAendernRequested({ klasse: klassenAndereSchule[0] }));

                secondClosed$.next({ ...result, schulkuerzel: '7654321S' });
                secondClosed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(2);
                expect(dialogMock.open).toHaveBeenLastCalledWith(
                    KlasseDialogComponent,
                    expect.objectContaining({
                        data: {
                            schulkuerzel: '7654321S',
                            name: 'Kastanienklasse',
                            submitButtonLabel: 'ändern',
                            version: 0,
                        } satisfies KlasseDialogData,
                    })
                );

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseAendern({ schulkuerzel, klasseId: 'abcdef', klasseRequest }),
                    SchulteilnahmeActions.klasseAendern({
                        schulkuerzel: '7654321S',
                        klasseId: '987654',
                        klasseRequest,
                    }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should open a dialog but dispatch no action when the dialog is cancelled', async () => {
            const { action$, effects, dialogMock, closed$ } = context;

            const emittedActions: Action[] = [];
            const subscription = effects.openDialogOnKlasseAendernRequested$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseAendernRequested({ klasse: klassen[0] }));

                closed$.next(undefined);
                closed$.complete();

                expect(dialogMock.open).toHaveBeenCalledTimes(1);
                expect(emittedActions).toEqual([]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });
});
