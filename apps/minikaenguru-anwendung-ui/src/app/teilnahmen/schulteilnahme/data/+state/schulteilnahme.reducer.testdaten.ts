import { HttpErrorResponse } from '@angular/common/http';
import { Klasse, Schulteilnahme, Person } from '../../model/schulteilnahme.model';
import { Schule } from '../../../../core/model/schulkatalog.model';

export function createSchulteilnahmeTestdaten() {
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
        angemeldetAm: '02.04.2026',
        anzahlKinder: 3,
        anzahlKlassen: 1,
        anzahlLoesungszettel: 2,
        auswertungsart: 'ONLINE',
        jahr: 2026,
        schule,
    };

    const person: Person = {
        schulkuerzel: 'S1234567',
        fullName: 'Rita Reihe',
    };

    const fremdePerson: Person = {
        schulkuerzel: '7654321S',
        fullName: 'Leo Lemma',
    };

    const klassen: Klasse[] = [
        {
            name: 'Fuchsklasse',
            schulkuerzel: 'S1234567',
            uuid: 'abcdef',
            anzahlKinder: 2,
            anzahlLoesungszettel: 2,
            version: 0,
        },
        {
            name: 'Tuxklasse',
            schulkuerzel: 'S1234567',
            uuid: '123456',
            anzahlKinder: 1,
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

    const neueKlasse: Klasse = {
        name: 'Luchsklasse',
        schulkuerzel: 'S1234567',
        uuid: 'eeeeee',
        anzahlKinder: 0,
        anzahlLoesungszettel: 0,
        version: 0,
    };

    const klasseAndereSchule: Klasse = {
        name: 'Lindenklasse',
        schulkuerzel: '7654321S',
        uuid: 'ffffff',
        anzahlKinder: 0,
        anzahlLoesungszettel: 0,
        version: 0,
    };

    const geaenderteKlasse: Klasse = {
        name: 'Eichhörnchenklasse',
        schulkuerzel: 'S1234567',
        uuid: '123456',
        anzahlKinder: 1,
        anzahlLoesungszettel: 0,
        version: 0,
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

    return {
        teilnahme,
        person,
        fremdePerson,
        klassen,
        klassenAndereSchule,
        neueKlasse,
        geaenderteKlasse,
        klasseAndereSchule,
        fehler,
    };
}
