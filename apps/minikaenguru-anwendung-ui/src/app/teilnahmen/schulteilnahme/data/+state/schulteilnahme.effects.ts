import { inject, Injectable, Injector } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, filter, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { MESSAGE_PUBLISHER } from '@matheportal/error-handling-api';
import { mapToErrorContext } from '@matheportal/shared-utils';
import { Store } from '@ngrx/store';
import { SchulteilnahmeHttpService } from '../schulteilnahme-http.service';
import { SchulteilnahmeActions } from './schulteilnahme.actions';
import {
    selectAnmeldendePersonLoadState,
    selectAusgewaehlteKlasse,
    selectKlassenLoadState,
    selectTeilnahme,
    selectTeilnahmeLoadState,
} from './schulteilnahme.selectors';
import { lehrpersonBerechtigungVerweigert } from '../../../../lehrperson/api/lehrperson-store.events';
import { selectSchuleWettbewerbskontext } from '../../../../schule/api/public-schule.selectors';
import {
    Klasse,
    KlasseDetails,
    KlasseDialogData,
    KlasseDialogResult,
    KlasseRequest,
    Person,
    Schulteilnahme,
} from '../../model/schulteilnahme.model';
import { Router } from '@angular/router';
import { portalRoutes } from '@matheportal/portal-navigation';
import { Dialog } from '@angular/cdk/dialog';
import { KlasseDialogComponent } from '../../features/klasse-dialog/klasse-dialog.component';
import { ErrorContext } from '@matheportal/shared-model';
import { ConfirmDialogData, ConfirmDialogOutcome } from '@matheportal/shared-components-model';
import { ConfirmDialogComponent } from '@matheportal/shared-components-ui';
import { HttpStatusCode } from '@angular/common/http';

@Injectable()
export class SchulteilnahmeEffects {
    #actions = inject(Actions);
    #httpService = inject(SchulteilnahmeHttpService);
    #messagePublisher = inject(MESSAGE_PUBLISHER);
    #router = inject(Router);
    #store = inject(Store);
    #injector = inject(Injector);
    #dialog = inject(Dialog);

    readonly ensureSchulteilnahmeGeladen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.ensureSchulteilnahmeGeladen),
            withLatestFrom(this.#store.select(selectTeilnahme), this.#store.select(selectTeilnahmeLoadState)),
            filter(([{ schulkuerzel }, teilnahme, loadState]) => {
                const andereSchule = teilnahme !== undefined && teilnahme.schule.kuerzel !== schulkuerzel;
                const needsLoad = loadState === 'not-loaded' || loadState === 'technical-error';
                return andereSchule || needsLoad;
            }),
            map(([{ schulkuerzel }]) => SchulteilnahmeActions.schulteilnahmeLaden({ schulkuerzel }))
        )
    );

    readonly schulteilnahmeLaden$ = createEffect(() => {
        return this.#actions.pipe(
            ofType(SchulteilnahmeActions.schulteilnahmeLaden),
            switchMap(({ schulkuerzel }) =>
                this.#httpService.loadAktuelleSchulteilnahme(schulkuerzel).pipe(
                    map((teilnahme: Schulteilnahme) =>
                        SchulteilnahmeActions.teilnahmeGeladen({
                            teilnahme,
                        })
                    ),
                    catchError((error: Error) => of(SchulteilnahmeActions.teilnahmeLadenFailed({ error })))
                )
            )
        );
    });

    readonly ensureAnmeldendePersonGeladenOnTeilnahmeAngemeldetOrGeladen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.teilnahmeAngemeldet, SchulteilnahmeActions.teilnahmeGeladen),
            map(({ teilnahme }) =>
                SchulteilnahmeActions.ensureAnmeldendePersonGeladen({ schulkuerzel: teilnahme.schule.kuerzel })
            )
        )
    );

    readonly ensureKlassenGeladenOnTeilnahmeAngemeldetOrGeladen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.teilnahmeAngemeldet, SchulteilnahmeActions.teilnahmeGeladen),
            map(({ teilnahme }) =>
                SchulteilnahmeActions.ensureKlassenGeladen({ schulkuerzel: teilnahme.schule.kuerzel })
            )
        )
    );

    readonly teilnahmeLadenFailed$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.teilnahmeLadenFailed),
            map(action => ({ errorContext: mapToErrorContext(action.error, true) })),
            tap(({ errorContext }) => {
                if (errorContext.httpStatus !== 404) {
                    this.#messagePublisher.publishError(errorContext.message);
                } else {
                    this.#messagePublisher.publishWarning(
                        'Die Schule ist noch nicht zum aktuellen Wettbewerb angemeldet.'
                    );
                }
            }),
            map(() => lehrpersonBerechtigungVerweigert())
        )
    );

    readonly ensureAnmeldendePersonGeladen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.ensureAnmeldendePersonGeladen),
            withLatestFrom(this.#store.select(selectAnmeldendePersonLoadState)),
            filter(([, loadState]) => loadState === 'not-loaded' || loadState === 'technical-error'),
            map(([{ schulkuerzel }]) => SchulteilnahmeActions.anmeldendePersonLaden({ schulkuerzel }))
        )
    );

    readonly ensureKlassenGeladen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.ensureKlassenGeladen),
            withLatestFrom(this.#store.select(selectKlassenLoadState)),
            filter(([, loadState]) => loadState === 'not-loaded' || loadState === 'technical-error'),
            map(([{ schulkuerzel }]) => SchulteilnahmeActions.klassenLaden({ schulkuerzel }))
        )
    );

    readonly anmeldendePersonLaden$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.anmeldendePersonLaden),
            switchMap(({ schulkuerzel }) =>
                this.#httpService.loadAnmeldendePerson(schulkuerzel).pipe(
                    map((person: Person) =>
                        SchulteilnahmeActions.anmeldendePersonGeladen({
                            person,
                        })
                    ),
                    catchError((error: Error) =>
                        of(SchulteilnahmeActions.anmeldendePersonLadenFailed({ schulkuerzel, error }))
                    )
                )
            )
        )
    );

    readonly klassenLaden$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klassenLaden),
            switchMap(({ schulkuerzel }) =>
                this.#httpService.loadKlassen(schulkuerzel).pipe(
                    map((klassen: Klasse[]) =>
                        SchulteilnahmeActions.klassenGeladen({
                            schulkuerzel,
                            klassen,
                        })
                    ),
                    catchError((error: Error) => of(SchulteilnahmeActions.klassenLadenFailed({ schulkuerzel, error })))
                )
            )
        )
    );

    readonly klassenLadenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klassenLadenFailed),
                tap(action => {
                    const errorContext = mapToErrorContext(action.error, false);
                    switch (errorContext.httpStatus) {
                        case HttpStatusCode.Unauthorized:
                        case HttpStatusCode.NotFound:
                            break;
                        default:
                            this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );

    readonly schulteilnahmeAnmelden$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.schulteilnahmeAnmelden),
            exhaustMap(({ schulkuerzel, auswertungsart }) =>
                this.#httpService.schuleAnmelden(schulkuerzel, auswertungsart).pipe(
                    withLatestFrom(this.#store.select(selectSchuleWettbewerbskontext)),
                    filter(
                        ([teilnahme, wettbewerbskontext]) =>
                            teilnahme.schule.kuerzel === wettbewerbskontext?.schule.kuerzel
                    ),
                    map(([teilnahme]) =>
                        SchulteilnahmeActions.teilnahmeAngemeldet({
                            teilnahme,
                        })
                    ),
                    catchError((error: Error) => of(SchulteilnahmeActions.teilnahmeAnmeldenFailed({ error })))
                )
            )
        )
    );

    readonly teilnahmeAnmeldenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.teilnahmeAnmeldenFailed),
                tap(action => {
                    const errorContext = mapToErrorContext(action.error, false);
                    this.#messagePublisher.publishError(errorContext.message);
                })
            ),
        { dispatch: false }
    );

    readonly navigateOnKlasseAusgewaehlt$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseAusgewaehlt),
                tap(({ klasse }) => {
                    // void ignoriert das Promise vom router. Dann hängt es nicht blöd in der Gegend herum.
                    void this.#router.navigate([
                        '/',
                        portalRoutes.minikaenguruAnwendung.root,
                        portalRoutes.minikaenguruAnwendung.lehrperson,
                        'schule',
                        klasse.schulkuerzel,
                        portalRoutes.minikaenguruAnwendung.schulteilnahme,
                        'klasse',
                        klasse.uuid,
                    ]);
                })
            ),
        { dispatch: false }
    );

    readonly klasseDetailsLaden$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseDetailsLaden),
            switchMap(({ klasse }) =>
                this.#httpService.loadKlasseDetails(klasse.schulkuerzel, klasse.uuid).pipe(
                    map((klasseDetails: KlasseDetails) =>
                        SchulteilnahmeActions.klasseDetailsGeladen({ klasseDetails })
                    ),
                    catchError((error: Error) => of(SchulteilnahmeActions.klasseDetailsLadenFailed({ klasse, error })))
                )
            )
        )
    );

    readonly klasseDetailsLadenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseDetailsLadenFailed),
                map(action => ({ errorContext: mapToErrorContext(action.error, true) })),
                tap(({ errorContext }) => {
                    switch (errorContext.httpStatus) {
                        case 403:
                            this.#messagePublisher.publishError(errorContext.message);
                            break;
                        case 404:
                            this.#messagePublisher.publishWarning('Die Klasse existiert nicht oder nicht mehr.');
                            break;
                        case 401:
                            break;
                        default:
                            this.#messagePublisher.publishError('Die Kinder konnten nicht geladen werden');
                    }
                })
            ),
        { dispatch: false }
    );

    readonly klassenNeuLaden$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klassenNeuLaden),
            switchMap(({ schulkuerzel }) =>
                this.#httpService.loadKlassen(schulkuerzel).pipe(
                    map((klassen: Klasse[]) =>
                        SchulteilnahmeActions.klassenGeladen({
                            schulkuerzel,
                            klassen,
                        })
                    ),
                    catchError((error: Error) =>
                        of(SchulteilnahmeActions.klassenNeuLadenFailed({ schulkuerzel, error }))
                    )
                )
            )
        )
    );

    readonly klassenNeuLadenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klassenNeuLadenFailed),
                map(action => ({ errorContext: mapToErrorContext(action.error, true) })),
                tap(({ errorContext }) => {
                    if (errorContext.httpStatus !== 401) {
                        this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );

    readonly openDialogOnKlasseAnlegenRequested$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseAnlegenRequested),
            exhaustMap(({ schulkuerzel }) => {
                const dialogRef = this.#dialog.open<KlasseDialogResult>(KlasseDialogComponent, {
                    width: '800px',
                    maxWidth: 'calc(100vw - 24px)',
                    maxHeight: 'calc(100dvh - 24px)',
                    data: {
                        schulkuerzel,
                        name: '',
                        submitButtonLabel: 'anlegen',
                        version: 0,
                    } satisfies KlasseDialogData,
                });

                return dialogRef.closed.pipe(
                    filter((result): result is KlasseDialogResult => result !== undefined),
                    map(result =>
                        SchulteilnahmeActions.klasseAnlegen({
                            schulkuerzel: result.schulkuerzel,
                            klasseRequest: {
                                name: result.name,
                                version: 0,
                            } satisfies KlasseRequest,
                        })
                    )
                );
            })
        )
    );

    readonly klasseAnlegen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseAnlegen),
            exhaustMap(({ schulkuerzel, klasseRequest }) =>
                this.#httpService.klasseAnlegen(schulkuerzel, klasseRequest).pipe(
                    map(klasse => SchulteilnahmeActions.klasseAngelegt({ klasse })),
                    catchError((error: Error) => of(SchulteilnahmeActions.klasseAnlegenFailed({ schulkuerzel, error })))
                )
            )
        )
    );

    readonly klasseAnlegenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseAnlegenFailed),
                tap(({ error }) => {
                    const errorContext: ErrorContext = mapToErrorContext(error, false);
                    switch (errorContext.httpStatus) {
                        case 401:
                            break;
                        case 409:
                            this.#messagePublisher.publishWarning(errorContext.message);
                            break;
                        default:
                            this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );

    readonly openDialogOnKlasseAendernRequested$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseAendernRequested),
            exhaustMap(({ klasse }) => {
                const dialogRef = this.#dialog.open<KlasseDialogResult>(KlasseDialogComponent, {
                    width: '800px',
                    maxWidth: 'calc(100vw - 24px)',
                    maxHeight: 'calc(100dvh - 24px)',
                    hasBackdrop: true,
                    disableClose: true,
                    closeOnNavigation: false,
                    data: {
                        schulkuerzel: klasse.schulkuerzel,
                        name: klasse.name,
                        submitButtonLabel: 'ändern',
                        version: klasse.version,
                    } satisfies KlasseDialogData,
                });

                return dialogRef.closed.pipe(
                    filter((result): result is KlasseDialogResult => result !== undefined),
                    map(result =>
                        SchulteilnahmeActions.klasseAendern({
                            schulkuerzel: result.schulkuerzel,
                            klasseId: klasse.uuid,
                            klasseRequest: { name: result.name, version: klasse.version } satisfies KlasseRequest,
                        })
                    )
                );
            })
        )
    );

    readonly klasseAendern$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseAendern),
            exhaustMap(({ schulkuerzel, klasseId, klasseRequest }) =>
                this.#httpService.klasseAendern(schulkuerzel, klasseId, klasseRequest).pipe(
                    map(klasse => SchulteilnahmeActions.klasseGeaendert({ klasse })),
                    catchError((error: Error) => of(SchulteilnahmeActions.klasseAendernFailed({ schulkuerzel, error })))
                )
            )
        )
    );

    readonly klasseAendernFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseAendernFailed),
                tap(({ error }) => {
                    const errorContext: ErrorContext = mapToErrorContext(error, true);
                    switch (errorContext.httpStatus) {
                        case 401:
                            break;
                        case 409:
                            this.#messagePublisher.publishWarning(errorContext.message);
                            break;
                        default:
                            this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );

    readonly openDialogOnKlasseLoeschenRequested$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseLoeschenRequested),
            exhaustMap(({ klasse }) => {
                let question = 'Möchten Sie die Klasse wirklich löschen?';
                if (klasse.anzahlKinder > 0) {
                    question = 'Möchten Sie die Klasse und alle Kinder dieser Klasse wirklich löschen?';
                }

                const data: ConfirmDialogData = {
                    question,
                };

                const dialogRef = this.#dialog.open<ConfirmDialogOutcome, ConfirmDialogData, ConfirmDialogComponent>(
                    ConfirmDialogComponent,
                    {
                        injector: this.#injector,
                        width: '800px',
                        maxWidth: 'calc(100vw - 24px)',
                        maxHeight: 'calc(100dvh - 24px)',
                        autoFocus: '[id="confirm-no-btn"]',
                        data,
                        ariaLabel: 'Bitte bestätigen',
                    }
                );

                return dialogRef.closed.pipe(
                    filter((result): result is ConfirmDialogOutcome => result?.confirmed === true),
                    map(() =>
                        SchulteilnahmeActions.klasseLoeschen({
                            schulkuerzel: klasse.schulkuerzel,
                            klasseId: klasse.uuid,
                        })
                    )
                );
            })
        )
    );

    readonly klasseLoeschen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.klasseLoeschen),
            exhaustMap(({ schulkuerzel, klasseId }) =>
                this.#httpService.klasseLoeschen(schulkuerzel, klasseId).pipe(
                    map(() => SchulteilnahmeActions.klasseGeloescht({ schulkuerzel, klasseId })),
                    catchError((error: Error) =>
                        of(SchulteilnahmeActions.klasseLoeschenFailed({ schulkuerzel, error }))
                    )
                )
            )
        )
    );

    readonly navigateOnKlasseGeloescht$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseGeloescht),
                withLatestFrom(this.#store.select(selectTeilnahme), this.#store.select(selectAusgewaehlteKlasse)),
                filter(
                    ([{ schulkuerzel }, teilnahme, ausgewaehlteKlasse]) =>
                        teilnahme !== undefined &&
                        teilnahme.schule.kuerzel === schulkuerzel &&
                        ausgewaehlteKlasse == undefined
                ),
                tap(([{ schulkuerzel }]) => {
                    // void ignoriert das Promise vom router. Dann hängt es nicht blöd in der Gegend herum.
                    void this.#router.navigate([
                        '/',
                        portalRoutes.minikaenguruAnwendung.root,
                        portalRoutes.minikaenguruAnwendung.lehrperson,
                        'schule',
                        schulkuerzel,
                        portalRoutes.minikaenguruAnwendung.schulteilnahme,
                    ]);
                })
            ),
        { dispatch: false }
    );

    readonly klasseLoeschenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.klasseLoeschenFailed),
                tap(({ error }) => {
                    const errorContext: ErrorContext = mapToErrorContext(error, true);
                    switch (errorContext.httpStatus) {
                        case 401:
                            break;
                        default:
                            this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );

    readonly openDialogOnAlleKlassenLoeschenRequested$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.alleKlassenLoeschenRequested),
            exhaustMap(({ schulkuerzel }) => {
                const question =
                    'Möchten Sie wirklich alle Klassen dieser Schule löschen? Bereits erfasste Kinder und Lösungszettel gehen dabei verloren.';

                const data: ConfirmDialogData = {
                    question,
                };

                const dialogRef = this.#dialog.open<ConfirmDialogOutcome, ConfirmDialogData, ConfirmDialogComponent>(
                    ConfirmDialogComponent,
                    {
                        injector: this.#injector,
                        width: '800px',
                        maxWidth: 'calc(100vw - 24px)',
                        maxHeight: 'calc(100dvh - 24px)',
                        autoFocus: '[id="confirm-no-btn"]',
                        data,
                        ariaLabel: 'Bitte bestätigen',
                    }
                );

                return dialogRef.closed.pipe(
                    filter((result): result is ConfirmDialogOutcome => result?.confirmed === true),
                    map(() =>
                        SchulteilnahmeActions.alleKlassenLoeschen({
                            schulkuerzel,
                        })
                    )
                );
            })
        )
    );

    readonly alleKlassenLoeschen$ = createEffect(() =>
        this.#actions.pipe(
            ofType(SchulteilnahmeActions.alleKlassenLoeschen),
            exhaustMap(({ schulkuerzel }) =>
                this.#httpService.klassenLoeschen(schulkuerzel).pipe(
                    map(() => SchulteilnahmeActions.alleKlassenGeloescht({ schulkuerzel })),
                    catchError((error: Error) =>
                        of(SchulteilnahmeActions.alleKlassenLoeschenFailed({ schulkuerzel, error }))
                    )
                )
            )
        )
    );

    readonly alleKlassenLoeschenFailed$ = createEffect(
        () =>
            this.#actions.pipe(
                ofType(SchulteilnahmeActions.alleKlassenLoeschenFailed),
                tap(({ error }) => {
                    const errorContext: ErrorContext = mapToErrorContext(error, true);
                    switch (errorContext.httpStatus) {
                        case 401:
                            break;
                        default:
                            this.#messagePublisher.publishError(errorContext.message);
                    }
                })
            ),
        { dispatch: false }
    );
}
