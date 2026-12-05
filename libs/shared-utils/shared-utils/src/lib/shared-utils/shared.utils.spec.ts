import { HttpErrorResponse } from '@angular/common/http';
import {
    AUTHORIZED_RESOURCE_LOAD_STATE,
    ErrorResponse,
    PUBLIC_RESOURCE_LOAD_STATE,
    RESTRICTED_RESOURCE_LOAD_STATE,
} from '@matheportal/shared-model';
import {
    assertDefined,
    errorResponseToString,
    extractErrorResponse,
    mapErrorToAuthorizedResourceLoadState,
    mapErrorToPublicResourceLoadState,
    mapErrorToRestrictedResourceLoadState,
    mapToErrorContext,
} from './shared.utils';

describe('shared utils', () => {
    const expectedNetzwerkfehlerErrorMessage =
        'Es konnte keine Antwort vom Server empfangen werden. Bitte prüfen Sie Ihre Internetverbindung. ' +
        'Falls Sie gerade Daten geändert haben, prüfen Sie vor einem erneuten Versuch, ob Ihre Änderungen übernommen wurden.';

    const expectedTechnicalErrorMessage =
        'Es ist ein technischer Fehler aufgetreten. Bitte versuchen Sie es später erneut. ' +
        'Wenn Sie eine Mail senden, fügen Sie bitte wenn möglich einen Screenshot hinzu.';

    const expectedConflictFallbackFehlermeldung =
        'Die Daten wurden zwischenzeitlich von einer anderen berechtigten Person geändert. ' +
        'Ihre Änderungen wurden nicht gespeichert. Bitte laden Sie die aktuellen Daten neu und versuchen Sie es anschließend erneut.';

    const expectedNotFoundFehlermeldung =
        'Die angeforderten Daten wurden nicht gefunden. ' +
        'Möglicherweise wurden sie inzwischen von einer anderen berechtigten Person gelöscht.';

    const expectedBadRequestFehlermeldung = 'Ihre Eingaben enthalten ungültige Zeichen. Bitte überprüfen Sie diese.';

    const technicalErrorStatusCodes = [
        400, 402, 404, 405, 406, 407, 408, 410, 411, 412, 413, 414, 415, 416, 417, 421, 422, 423, 424, 425, 426, 428,
        429, 431, 451,
    ];

    const badRequestErrorResponse: ErrorResponse = {
        message: 'Die Eingaben enthalten ungültige Werte.',
        constraintViolations: [
            {
                field: 'vorname',
                message: 'enthält ungültige Zeichen',
            },
            {
                field: 'klassenstufe',
                message: 'muss 1 oder 2 sein',
            },
        ],
    };

    const badRequest = new HttpErrorResponse({
        status: 400,
        statusText: 'bad request',
        error: badRequestErrorResponse,
    });

    describe('assertDefined', () => {
        it('returns the value when defined', () => {
            const result = assertDefined({ foo: 'hallo' }, 'ich hätte jetzt defined erwartet');

            expect(result).toEqual({ foo: 'hallo' });
        });

        it('throws an Error when undefined', () => {
            expect(() => assertDefined(undefined, 'ich hätte jetzt defined erwartet')).toThrow(
                'ich hätte jetzt defined erwartet'
            );
        });
    });

    describe('mapErrorToPublicResourceLoadState', () => {
        it('returns not-found for 404 when notFound is valid', () => {
            const result: PUBLIC_RESOURCE_LOAD_STATE = mapErrorToPublicResourceLoadState(
                new HttpErrorResponse({
                    status: 404,
                    statusText: 'not-found',
                    error: 'boom',
                    url: '/public-resource/',
                }),
                true
            );

            expect(result).toBe('not-found');
        });

        it.each(technicalErrorStatusCodes)(
            'returns technical-error for %i when notFound is invalid',
            httpStatusCode => {
                const result: PUBLIC_RESOURCE_LOAD_STATE = mapErrorToPublicResourceLoadState(
                    new HttpErrorResponse({
                        status: httpStatusCode,
                        statusText: 'bad request',
                        error: 'boom',
                        url: '/public-resource/',
                    }),
                    false
                );

                expect(result).toBe('technical-error');
            }
        );

        it.each([401, 403])('returns technical-error for %i when notFound is invalid', httpStatusCode => {
            const result: PUBLIC_RESOURCE_LOAD_STATE = mapErrorToPublicResourceLoadState(
                new HttpErrorResponse({
                    status: httpStatusCode,
                    statusText: 'random error',
                    error: 'boom',
                    url: '/public-resource/',
                }),
                false
            );

            expect(result).toBe('technical-error');
        });

        describe.each([false, true])('notFoundIsAValidResponseStatus = %s', notFoundIsAValidResponseStatus => {
            it('returns technical-error for a 5xx status', () => {
                const httpStatusCode = Math.floor(Math.random() * 100) + 500;
                const result: PUBLIC_RESOURCE_LOAD_STATE = mapErrorToPublicResourceLoadState(
                    new HttpErrorResponse({
                        status: httpStatusCode,
                        statusText: 'random error',
                        error: 'boom',
                        url: '/public-resource/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });

            it('returns technical-error for another Error', () => {
                const error = new Error('uiuiui');
                const result: PUBLIC_RESOURCE_LOAD_STATE = mapErrorToPublicResourceLoadState(
                    error,
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });
        });
    });

    describe('mapErrorToRestrictedResourceLoadState', () => {
        it('returns not-found for 404 when notFound is valid', () => {
            const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                new HttpErrorResponse({
                    status: 404,
                    statusText: 'not-found',
                    error: 'boom',
                    url: '/ORT-1/schulen/',
                }),
                true
            );

            expect(result).toBe('not-found');
        });

        describe.each(['bad request', 'random error'])('statusText = %s', statusText => {
            it.each(technicalErrorStatusCodes)(
                'returns technical-error for %i when notFound is invalid',
                httpStatusCode => {
                    const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                        new HttpErrorResponse({
                            status: httpStatusCode,
                            statusText,
                            error: 'boom',
                            url: '/ORT-1/schulen/',
                        }),
                        false
                    );

                    expect(result).toBe('technical-error');
                }
            );
        });

        describe.each([false, true])('notFoundIsAValidResponseStatus = %s', notFoundIsAValidResponseStatus => {
            it('returns unauthorized for 401', () => {
                const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                    new HttpErrorResponse({
                        status: 401,
                        statusText: 'unauthorized',
                        error: 'boom',
                        url: '/irgendeine/resource/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('unauthorized');
            });

            it('returns unauthorized for 403', () => {
                const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                    new HttpErrorResponse({
                        status: 403,
                        statusText: 'forbidden',
                        error: 'boom',
                        url: '/ORT-1/schulen/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('unauthorized');
            });

            it('returns technical-error for a 5xx status', () => {
                const httpStatusCode = Math.floor(Math.random() * 100) + 500;
                const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                    new HttpErrorResponse({
                        status: httpStatusCode,
                        statusText: 'random error',
                        error: 'boom',
                        url: '/ORT-1/schulen/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });

            it('returns technical-error for another Error', () => {
                const error = new Error('uiuiui');
                const result: RESTRICTED_RESOURCE_LOAD_STATE = mapErrorToRestrictedResourceLoadState(
                    error,
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });
        });
    });

    describe('mapErrorToAuthorizedResourceLoadState', () => {
        it('returns not-found for 404 when notFound is valid', () => {
            const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                new HttpErrorResponse({
                    status: 404,
                    statusText: 'not-found',
                    error: 'boom',
                    url: '/ORT-1/schulen/',
                }),
                true
            );

            expect(result).toBe('not-found');
        });

        it.each(technicalErrorStatusCodes)(
            'returns technical-error for %i when notFound is invalid',
            httpStatusCode => {
                const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                    new HttpErrorResponse({
                        status: httpStatusCode,
                        statusText: 'random error',
                        error: 'boom',
                        url: '/ORT-1/schulen/',
                    }),
                    false
                );

                expect(result).toBe('technical-error');
            }
        );

        describe.each([false, true])('notFoundIsAValidResponseStatus = %s', notFoundIsAValidResponseStatus => {
            it('returns unauthorized for 401', () => {
                const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                    new HttpErrorResponse({
                        status: 401,
                        statusText: 'unauthorized',
                        error: 'boom',
                        url: '/irgendeine/resource/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('unauthorized');
            });

            it('returns forbidden for 403', () => {
                const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                    new HttpErrorResponse({
                        status: 403,
                        statusText: 'forbidden',
                        error: 'boom',
                        url: '/ORT-1/schulen/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('forbidden');
            });

            it('returns technical-error for a 5xx status', () => {
                const httpStatusCode = Math.floor(Math.random() * 100) + 500;
                const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                    new HttpErrorResponse({
                        status: httpStatusCode,
                        statusText: 'random error',
                        error: 'boom',
                        url: '/ORT-1/schulen/',
                    }),
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });

            it('returns technical-error for another Error', () => {
                const error = new Error('uiuiui');
                const result: AUTHORIZED_RESOURCE_LOAD_STATE = mapErrorToAuthorizedResourceLoadState(
                    error,
                    notFoundIsAValidResponseStatus
                );

                expect(result).toBe('technical-error');
            });
        });
    });

    describe('errorResponseToString', () => {
        it('handles an ErrorResponse without constraintViolations', () => {
            const errorResponse: ErrorResponse = {
                message: 'eine Fehlermeldung',
                constraintViolations: [],
            };

            expect(errorResponseToString(errorResponse)).toBe('eine Fehlermeldung');
        });

        it('handles an ErrorResponse with one constraintViolation', () => {
            const errorResponse: ErrorResponse = {
                message: 'es gab Validierungsfehler',
                constraintViolations: [
                    {
                        field: 'field-1',
                        message: 'message-1',
                    },
                ],
            };

            expect(errorResponseToString(errorResponse)).toBe('es gab Validierungsfehler (field-1: message-1)');
        });

        it('handles an ErrorResponse with two constraintViolations', () => {
            const errorResponse: ErrorResponse = {
                message: 'es gab Validierungsfehler',
                constraintViolations: [
                    {
                        field: 'field-1',
                        message: 'message-1',
                    },
                    {
                        field: 'field-2',
                        message: 'message-2',
                    },
                ],
            };

            expect(errorResponseToString(errorResponse)).toBe(
                'es gab Validierungsfehler (field-1: message-1, field-2: message-2)'
            );
        });

        it('handles the ErrorResponse from minikaenguru-error.mapper-tests', () => {
            expect(errorResponseToString(badRequestErrorResponse)).toBe(
                'Die Eingaben enthalten ungültige Werte. (vorname: enthält ungültige Zeichen, klassenstufe: muss 1 oder 2 sein)'
            );
        });
    });

    describe('mapToErrorContext', () => {
        const errorResponse: ErrorResponse = {
            message: 'Diese Meldung kommt aus dem Backend.',
            constraintViolations: [],
        };

        const unauthorized = new HttpErrorResponse({ status: 401, statusText: 'unauthorized' });
        const forbidden = new HttpErrorResponse({ status: 403, statusText: 'unauthorized' });
        const notFound = new HttpErrorResponse({ status: 404, statusText: 'not found' });

        const conflict = new HttpErrorResponse({
            status: 409,
            statusText: 'conflict',
            error: errorResponse,
        });

        const internalServerError = new HttpErrorResponse({
            status: 500,
            statusText: 'internal server error',
            error: errorResponse,
        });

        it('maps not found when notFound is valid', () => {
            expect(mapToErrorContext(notFound, true)).toEqual({
                httpStatus: 404,
                message: expectedNotFoundFehlermeldung,
            });
        });

        it('maps not found when notFound is invalid', () => {
            expect(mapToErrorContext(notFound, false)).toEqual({
                httpStatus: 404,
                message: expectedTechnicalErrorMessage,
            });
        });

        describe.each([false, true])('notFoundIsAValidResponseStatus = %s', notFoundIsAValidResponseStatus => {
            it('maps bad request with an ErrorResponse', () => {
                expect(mapToErrorContext(badRequest, notFoundIsAValidResponseStatus)).toEqual({
                    httpStatus: 400,
                    message:
                        'Die Eingaben enthalten ungültige Werte. (vorname: enthält ungültige Zeichen, klassenstufe: muss 1 oder 2 sein)',
                });
            });

            it('maps bad request without an ErrorResponse', () => {
                expect(
                    mapToErrorContext(new HttpErrorResponse({ status: 400 }), notFoundIsAValidResponseStatus)
                ).toEqual({
                    httpStatus: 400,
                    message: expectedBadRequestFehlermeldung,
                });
            });

            it('maps unauthorized', () => {
                expect(mapToErrorContext(unauthorized, notFoundIsAValidResponseStatus)).toEqual({
                    httpStatus: 401,
                    message: 'Sie haben leider keine Berechtigung für diese Aktion.',
                });
            });

            it('maps forbidden', () => {
                expect(mapToErrorContext(forbidden, notFoundIsAValidResponseStatus)).toEqual({
                    httpStatus: 403,
                    message: 'Sie haben leider keine Berechtigung für diese Aktion.',
                });
            });

            it('maps conflict with an ErrorResponse', () => {
                expect(mapToErrorContext(conflict, notFoundIsAValidResponseStatus)).toEqual({
                    httpStatus: 409,
                    message: 'Diese Meldung kommt aus dem Backend.',
                });
            });

            it('maps conflict without an ErrorResponse', () => {
                expect(
                    mapToErrorContext(new HttpErrorResponse({ status: 409 }), notFoundIsAValidResponseStatus)
                ).toEqual({
                    httpStatus: 409,
                    message: expectedConflictFallbackFehlermeldung,
                });
            });

            it('maps internal server error with an ErrorResponse', () => {
                expect(mapToErrorContext(internalServerError, notFoundIsAValidResponseStatus)).toEqual({
                    httpStatus: 500,
                    message: 'Diese Meldung kommt aus dem Backend.',
                });
            });

            it('maps internal server error without an ErrorResponse', () => {
                expect(
                    mapToErrorContext(new HttpErrorResponse({ status: 500 }), notFoundIsAValidResponseStatus)
                ).toEqual({
                    httpStatus: 500,
                    message: expectedTechnicalErrorMessage,
                });
            });

            it('maps another Error', () => {
                expect(
                    mapToErrorContext(new Error('damit hat nun keiner gerechnet'), notFoundIsAValidResponseStatus)
                ).toEqual({
                    httpStatus: undefined,
                    message: expectedTechnicalErrorMessage,
                });
            });
            it('maps 0', () => {
                expect(mapToErrorContext(new HttpErrorResponse({ status: 0 }), notFoundIsAValidResponseStatus)).toEqual(
                    {
                        httpStatus: 0,
                        message: expectedNetzwerkfehlerErrorMessage,
                    }
                );
            });
        });
    });
});
