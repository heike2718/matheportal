import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchulteilnahmeFacade } from '../../api/schulteilnahme.facade';
import { KlassenListComponent } from '../klassen-list/klassen-list.component';
import { Klasse } from '../../model/schulteilnahme.model';
import { SchulteilnahmeInfoComponent } from '../schulteilnahme-info/schulteilnahme-info.component';

@Component({
    selector: 'mka-schulteilnahme',
    imports: [RouterLink, SchulteilnahmeInfoComponent, KlassenListComponent],
    templateUrl: './schulteilnahme.component.html',
    styleUrl: './schulteilnahme.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchulteilnahmeComponent {
    readonly #schulteilnahmeFacade = inject(SchulteilnahmeFacade);

    readonly teilnahme = this.#schulteilnahmeFacade.aktuelleTeilnahme;

    readonly klassen = this.#schulteilnahmeFacade.klassen;

    onKlassenNeuLaden(): void {
        const teilnahme = this.teilnahme();

        if (teilnahme === undefined) {
            return;
        }

        this.#schulteilnahmeFacade.klassenNeuLaden(teilnahme.schule.kuerzel);
    }

    onKlasseSelected(klasse: Klasse): void {
        this.#schulteilnahmeFacade.klasseAusgewaehlt(klasse);
    }

    onKlasseUmbenennen(klasse: Klasse): void {
        this.#schulteilnahmeFacade.klasseUmbenennenRequested(klasse);
    }

    onKlasseLoeschen(klasse: Klasse): void {
        this.#schulteilnahmeFacade.klasseLoeschenRequested(klasse);
    }

    onKlasseAnlegen(): void {
        this.#schulteilnahmeFacade.klasseAnlegenRequested(this.teilnahme()?.schule.kuerzel);
    }

    onAlleKlassenLoeschen(): void {
        const teilnahme = this.teilnahme();

        if (teilnahme === undefined) {
            return;
        }
        this.#schulteilnahmeFacade.alleKlassenLoeschenRequested(teilnahme.schule.kuerzel);
    }

    onKlassenlisteHochladen(): void {
        console.log('hier gehört ein FileUpload hin');
    }
}
