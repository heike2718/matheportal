import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Klasse } from '../../model/schulteilnahme.model';

@Component({
    selector: 'mka-klasse-card',
    imports: [MatIconModule],
    templateUrl: './klasse-card.component.html',
    styleUrl: './klasse-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KlasseCardComponent {
    readonly klasse = input.required<Klasse>();

    readonly klasseSelected = output<Klasse>();
    readonly klasseUmbenennen = output<Klasse>();
    readonly klasseLoeschen = output<Klasse>();

    readonly alleLoesungszettelErfasst = computed(() => {
        const { anzahlKinder, anzahlLoesungszettel } = this.klasse();

        return anzahlKinder > 0 && anzahlLoesungszettel === anzahlKinder;
    });

    readonly fortschrittProzent = computed(() => {
        const { anzahlKinder, anzahlLoesungszettel } = this.klasse();

        if (anzahlKinder <= 0) {
            return 0;
        }

        return Math.min(100, Math.max(0, (anzahlLoesungszettel / anzahlKinder) * 100));
    });

    readonly statusText = computed(() => {
        const { anzahlKinder, anzahlLoesungszettel } = this.klasse();

        if (anzahlKinder === 0) {
            return 'Noch keine Kinder erfasst';
        }

        if (this.alleLoesungszettelErfasst()) {
            return 'Alle Lösungszettel erfasst';
        }

        return `${anzahlLoesungszettel} von ${anzahlKinder} Lösungszetteln erfasst`;
    });
}
