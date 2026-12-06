import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
    AUTHORIZED_RESOURCE_LOAD_STATE,
    BAD_REQUEST_FALLBACK_FEHLERMELDUNG,
    CONFLICT_FALLBACK_FEHLERMELDUNG,
    ConstraintViolation,
    ErrorContext,
    ErrorResponse,
    FACHLICHE_AUTH_FEHLERMELDUNG,
    NETZWERKFEHLER_FEHLERMELDUNG,
    NOT_FOUND_FEHLERMELDUNG,
    PUBLIC_RESOURCE_LOAD_STATE,
    RESTRICTED_RESOURCE_LOAD_STATE,
    TECHNISCHER_FEHLER_FEHLERMELDUNG,
} from '@matheportal/shared-model';

export function mapErrorToPublicResourceLoadState(
    error: Error,
    notFoundIsAValidResponseStatus: boolean
): PUBLIC_RESOURCE_LOAD_STATE {
    if (error.name === 'HttpErrorResponse') {
        const httpError = error as HttpErrorResponse;
        if (httpError.status === 404) {
            return notFoundIsAValidResponseStatus ? 'not-found' : 'technical-error';
        }
    }
    return 'technical-error';
}

export function mapErrorToRestrictedResourceLoadState(
    error: Error,
    notFoundIsAValidResponseStatus: boolean
): RESTRICTED_RESOURCE_LOAD_STATE {
    if (error.name === 'HttpErrorResponse') {
        const httpError = error as HttpErrorResponse;
        switch (httpError.status) {
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.Forbidden:
                return 'unauthorized';
            case HttpStatusCode.NotFound:
                return notFoundIsAValidResponseStatus ? 'not-found' : 'technical-error';
            default:
                return 'technical-error';
        }
    }
    return 'technical-error';
}

export function mapErrorToAuthorizedResourceLoadState(
    error: Error,
    notFoundIsAValidResponseStatus: boolean
): AUTHORIZED_RESOURCE_LOAD_STATE {
    if (error.name === 'HttpErrorResponse') {
        const httpError = error as HttpErrorResponse;
        switch (httpError.status) {
            case HttpStatusCode.Unauthorized:
                return 'unauthorized';
            case HttpStatusCode.Forbidden:
                return 'forbidden';
            case HttpStatusCode.NotFound:
                return notFoundIsAValidResponseStatus ? 'not-found' : 'technical-error';
            default:
                return 'technical-error';
        }
    }
    return 'technical-error';
}

export function assertDefined<T>(value: T | undefined, message: string): T {
    if (value === undefined) {
        throw new Error(message);
    }
    return value;
}

function constraintViolationToString(cv: ConstraintViolation): string {
    return cv.field + ': ' + cv.message;
}

export function errorResponseToString(errorResponse: ErrorResponse): string {
    let result = errorResponse.message;
    if (errorResponse.constraintViolations.length > 0) {
        result += ' (';
    }
    let count = 0;
    for (const cv of errorResponse.constraintViolations) {
        result = result + constraintViolationToString(cv);
        if (count <= errorResponse.constraintViolations.length - 2) {
            result = result + ', ';
            count++;
        }
    }
    if (errorResponse.constraintViolations.length > 0) {
        result += ')';
    }
    return result;
}

export function mapToErrorContext(error: Error, notFoundIsAValidResponseStatus: boolean): ErrorContext {
    let errorResponse: ErrorResponse = {
        message: TECHNISCHER_FEHLER_FEHLERMELDUNG,
        constraintViolations: [],
    };

    let httpStatus: number | undefined = undefined;

    if (error.name === 'HttpErrorResponse') {
        const httpError = error as HttpErrorResponse;
        httpStatus = httpError.status;
        errorResponse = extractErrorResponse(httpError, notFoundIsAValidResponseStatus);
    }
    const message = errorResponseToString(errorResponse);
    return { httpStatus, message };
}

/**
 * Nur für Tests public. Bitte immer mapToErrorContext verwenden.
 * @param error payload im HttpErrorResponse
 * @param notFoundIsAValidResponseStatus boolean
 * @returns ErrorResponse
 */
export function extractErrorResponse(error: HttpErrorResponse, notFoundIsAValidResponseStatus: boolean): ErrorResponse {
    const httpStatus = error.status;
    const theError = error.error;

    if (theError) {
        if (theError['constraintViolations']) {
            return { message: theError['message'], constraintViolations: theError['constraintViolations'] };
        } else {
            switch (httpStatus) {
                case 0:
                    return { message: NETZWERKFEHLER_FEHLERMELDUNG, constraintViolations: [] };
                case HttpStatusCode.BadRequest:
                    return { message: BAD_REQUEST_FALLBACK_FEHLERMELDUNG, constraintViolations: [] };
                case HttpStatusCode.Unauthorized:
                case HttpStatusCode.Forbidden:
                    return { message: FACHLICHE_AUTH_FEHLERMELDUNG, constraintViolations: [] };
                case HttpStatusCode.NotFound:
                    return notFoundIsAValidResponseStatus
                        ? { message: NOT_FOUND_FEHLERMELDUNG, constraintViolations: [] }
                        : { message: TECHNISCHER_FEHLER_FEHLERMELDUNG, constraintViolations: [] };
                case HttpStatusCode.Conflict:
                    return {
                        message: theError['message'] ? theError['message'] : CONFLICT_FALLBACK_FEHLERMELDUNG,
                        constraintViolations: [],
                    };
                default:
                    return { message: TECHNISCHER_FEHLER_FEHLERMELDUNG, constraintViolations: [] };
            }
        }
    } else {
        switch (httpStatus) {
            case 0:
                return { message: NETZWERKFEHLER_FEHLERMELDUNG, constraintViolations: [] };
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.Forbidden:
                return { message: FACHLICHE_AUTH_FEHLERMELDUNG, constraintViolations: [] };
            case HttpStatusCode.BadRequest:
                return { message: BAD_REQUEST_FALLBACK_FEHLERMELDUNG, constraintViolations: [] };
            case HttpStatusCode.NotFound:
                return notFoundIsAValidResponseStatus
                    ? { message: NOT_FOUND_FEHLERMELDUNG, constraintViolations: [] }
                    : { message: TECHNISCHER_FEHLER_FEHLERMELDUNG, constraintViolations: [] };
            case HttpStatusCode.Conflict:
                return {
                    message: CONFLICT_FALLBACK_FEHLERMELDUNG,
                    constraintViolations: [],
                };
            default:
                return { message: TECHNISCHER_FEHLER_FEHLERMELDUNG, constraintViolations: [] };
        }
    }
}
