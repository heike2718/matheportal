import { inject, Injectable } from '@angular/core';
import { MINIKAENGURU_ANWENDUNG_CONFIGURATION } from '../../../config/minikaenguru-anwendung.configuration';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { paths } from '../../../generated/api-types';
import { ERROR_MESSAGE_HANDLED_LOCALLY } from '@matheportal/feedback-contracts';
import { Privatteilnahme } from '../model/privatteilnahme.model';

@Injectable()
export class PrivatteilnahmeHttpService {
    #config = inject(MINIKAENGURU_ANWENDUNG_CONFIGURATION);
    #httpClient = inject(HttpClient);

    /**
     * Meldet die eingeloggte Privatperson zum aktuellen Wettbewerb an.
     * @returns Observable auf Teilnahme
     */
    public privatAnmelden(): Observable<Privatteilnahme> {
        const path: keyof paths = '/api/privatperson/me/aktuelle-teilnahme';
        return this.#httpClient.post<Privatteilnahme>(this.#config.apiUrl + path, null, {
            context: new HttpContext().set(ERROR_MESSAGE_HANDLED_LOCALLY, true),
            withCredentials: true,
        });
    }

    /**
     * Läd die Daten der aktuellen Teilnahme der eingeloggten Privatperson.
     * @returns Observable auf Teilnahme
     */
    public loadAktuellePrivatteilnahme(): Observable<Privatteilnahme> {
        const path: keyof paths = '/api/privatperson/me/aktuelle-teilnahme';
        return this.#httpClient.get<Privatteilnahme>(this.#config.apiUrl + path, {
            context: new HttpContext().set(ERROR_MESSAGE_HANDLED_LOCALLY, true),
            withCredentials: true,
        });
    }
}
