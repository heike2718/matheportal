import { vi } from 'vitest';
import { Action } from '@ngrx/store';
import { getEffectsMetadata } from '@ngrx/effects';
import { finalize, firstValueFrom, of, Subject, throwError } from 'rxjs';
import { KlasseDetails } from '../../model/schulteilnahme.model';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import { setupSchulteilnahmeEffectsTest } from './schulteilnahme.effects.testsetup';
import { createSchulteilnahmeEffectsTestdaten } from './schulteilnahme.effects.testdaten';

describe('SchulteilnahmeEffects: Klassendetails', () => {
    let context: ReturnType<typeof setupSchulteilnahmeEffectsTest>;

    const { klassen, fuchsklasseDetails, tuxklasseDetails, fehler } = createSchulteilnahmeEffectsTestdaten();

    beforeEach(() => {
        context = setupSchulteilnahmeEffectsTest();
    });

    describe('klasseDetailsLaden$', () => {
        it('should call the httpService and map to klasseDetailsGeladen', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.loadKlasseDetails.mockReturnValueOnce(of(fuchsklasseDetails));

            const promise = firstValueFrom(effects.klasseDetailsLaden$);

            action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] }));

            const emitted = await promise;

            expect(emitted).toEqual(SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: fuchsklasseDetails }));
            expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledOnce();
            expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledWith('S1234567', 'abcdef');
        });

        it('should call the httpService and map to klasseDetailsLadenFailed on error', async () => {
            const { action$, effects, httpServiceMock } = context;

            httpServiceMock.loadKlasseDetails.mockReturnValueOnce(throwError(() => fehler.http500));

            const promise = firstValueFrom(effects.klasseDetailsLaden$);

            action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] }));

            const emitted = await promise;

            expect(emitted).toEqual(
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassen[0],
                    error: fehler.http500,
                })
            );
            expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledOnce();
            expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledWith('S1234567', 'abcdef');
        });

        it('should switch to the latest action and cancel previous pending request (switchMap)', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<KlasseDetails>();
            const httpSecond$ = new Subject<KlasseDetails>();

            const firstRequestFinalized = vi.fn();

            httpServiceMock.loadKlasseDetails
                .mockReturnValueOnce(httpFirst$.pipe(finalize(firstRequestFinalized)))
                .mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseDetailsLaden$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] }));

                expect(firstRequestFinalized).not.toHaveBeenCalled();
                expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledTimes(1);
                expect(httpServiceMock.loadKlasseDetails).toHaveBeenNthCalledWith(1, 'S1234567', 'abcdef');
                expect(emittedActions).toEqual([]);

                action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[1] }));

                expect(firstRequestFinalized).toHaveBeenCalledOnce();
                expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.loadKlasseDetails).toHaveBeenNthCalledWith(2, 'S1234567', '123456');

                httpFirst$.next(fuchsklasseDetails);
                httpFirst$.complete();

                expect(emittedActions).toEqual([]);

                httpSecond$.next(tuxklasseDetails);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: tuxklasseDetails }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });

        it('should keep the effects stream alive after an error occurred', () => {
            const { action$, effects, httpServiceMock } = context;

            const httpFirst$ = new Subject<KlasseDetails>();
            const httpSecond$ = new Subject<KlasseDetails>();

            httpServiceMock.loadKlasseDetails.mockReturnValueOnce(httpFirst$).mockReturnValueOnce(httpSecond$);

            const emittedActions: Action[] = [];
            const subscription = effects.klasseDetailsLaden$.subscribe(action => {
                emittedActions.push(action);
            });

            try {
                action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[0] }));

                httpFirst$.error(fehler.http500);

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseDetailsLadenFailed({
                        klasse: klassen[0],
                        error: fehler.http500,
                    }),
                ]);

                action$.next(SchulteilnahmeActions.klasseDetailsLaden({ klasse: klassen[1] }));

                expect(httpServiceMock.loadKlasseDetails).toHaveBeenCalledTimes(2);
                expect(httpServiceMock.loadKlasseDetails).toHaveBeenLastCalledWith('S1234567', '123456');

                httpSecond$.next(tuxklasseDetails);
                httpSecond$.complete();

                expect(emittedActions).toEqual([
                    SchulteilnahmeActions.klasseDetailsLadenFailed({
                        klasse: klassen[0],
                        error: fehler.http500,
                    }),
                    SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails: tuxklasseDetails }),
                ]);
            } finally {
                subscription.unsubscribe();
            }
        });
    });

    describe('klasseDetailsLadenFailed$', () => {
        it('should be configured not to dispatch actions', () => {
            const metadata = getEffectsMetadata(context.effects);

            expect(metadata.klasseDetailsLadenFailed$?.dispatch).toBe(false);
        });

        it('should not show a message when http-status is 401', async () => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseDetailsLadenFailed$);

            action$.next(
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassen[0],
                    error: fehler.http401,
                })
            );

            await promise;

            expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });

        it('should show an error when http-status is 403', async () => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseDetailsLadenFailed$);

            action$.next(
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassen[0],
                    error: fehler.http403,
                })
            );

            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith(
                'Sie haben leider keine Berechtigung für diese Aktion.'
            );
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });

        it('should show a warning when http-status is 404', async () => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseDetailsLadenFailed$);

            action$.next(
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassen[0],
                    error: fehler.http404,
                })
            );

            await promise;

            expect(messagePublisherMock.publishWarning).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishWarning).toHaveBeenCalledWith(
                'Die Klasse existiert nicht oder nicht mehr.'
            );
            expect(messagePublisherMock.publishError).not.toHaveBeenCalled();
        });

        it.each([
            { name: 'bad request', error: fehler.http400 },
            { name: 'conflict', error: fehler.http409 },
            { name: 'server error', error: fehler.http500 },
            { name: 'unexpected', error: fehler.unexpected },
        ])('should show the fallback error when error is $name', async ({ error }) => {
            const { action$, effects, messagePublisherMock } = context;

            const promise = firstValueFrom(effects.klasseDetailsLadenFailed$);

            action$.next(
                SchulteilnahmeActions.klasseDetailsLadenFailed({
                    klasse: klassen[0],
                    error,
                })
            );

            await promise;

            expect(messagePublisherMock.publishError).toHaveBeenCalledOnce();
            expect(messagePublisherMock.publishError).toHaveBeenCalledWith('Die Kinder konnten nicht geladen werden');
            expect(messagePublisherMock.publishWarning).not.toHaveBeenCalled();
        });
    });
});
