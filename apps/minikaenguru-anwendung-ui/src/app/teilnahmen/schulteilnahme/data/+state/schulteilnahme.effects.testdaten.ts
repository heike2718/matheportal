import { HttpErrorResponse } from '@angular/common/http';
import { Klasse, Schulteilnahme } from '../../model/schulteilnahme.model';
import { Schule } from '../../../../core/model/schulkatalog.model';

export function createSchulteilnahmeEffectsTestdaten() {
    const schule: Schule = {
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
    };

    const teilnahme: Schulteilnahme = {
        angemeldetAm: '27.02.2027',
        anzahlKinder: 56,
        anzahlKlassen: 2,
        anzahlLoesungszettel: 14,
        auswertungsart: 'ONLINE',
        jahr: 2027,
        schule,
    };

    const fehler = {
        http400: new HttpErrorResponse({
            status: 400,
            statusText: 'Bad Request',
            error: 'boom',
            url: '/schulen/',
        }),
        http401: new HttpErrorResponse({
            status: 401,
            statusText: 'Unauthorized',
            error: 'boom',
            url: '/schulen/',
        }),
        http403: new HttpErrorResponse({
            status: 403,
            statusText: 'Forbidden',
            error: 'boom',
            url: '/schulen/',
        }),
        http404: new HttpErrorResponse({
            status: 404,
            statusText: 'Not Found',
            error: 'boom',
            url: '/schulen/',
        }),
        http409: new HttpErrorResponse({
            status: 409,
            statusText: 'Conflict',
            error: 'boom',
            url: '/schulen/',
        }),
        http500: new HttpErrorResponse({
            status: 500,
            statusText: 'Internal Server Error',
            error: 'boom',
            url: '/schulen/',
        }),
        unexpected: new Error('uiuiui'),
    };

    const klassen: Klasse[] = [
        {
            name: 'Fuchsklasse',
            schulkuerzel: 'S1234567',
            uuid: 'abcdef',
            anzahlKinder: 0,
            anzahlLoesungszettel: 0,
            version: 0,
        },
        {
            name: 'Tuxklasse',
            schulkuerzel: 'S1234567',
            uuid: '123456',
            anzahlKinder: 0,
            anzahlLoesungszettel: 0,
            version: 0,
        },
    ];

    const klassenAndereSchule: Klasse[] = [
        {
            name: 'Kastanienklasse',
            schulkuerzel: '7654321S',
            uuid: '987654',
            anzahlKinder: 0,
            anzahlLoesungszettel: 0,
            version: 0,
        },
    ];

    return {
        teilnahme,
        klassen,
        klassenAndereSchule,
        fehler,
    };
}
