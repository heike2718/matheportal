import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Klasse } from '../../model/schulteilnahme.model';
import { KlasseCardComponent } from '../klasse-card/klasse-card.component';

@Component({
    selector: 'mka-klassen-list',
    imports: [KlasseCardComponent, MatButtonModule, MatIconModule],
    templateUrl: './klassen-list.component.html',
    styleUrl: './klassen-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KlassenListComponent {
    readonly klassen = input.required<Klasse[]>();
    readonly neuLaden = output<void>();
    readonly klasseSelected = output<Klasse>();
    readonly klasseUmbenennen = output<Klasse>();
    readonly klasseLoeschen = output<Klasse>();
    readonly klassenlisteHochladen = output<void>();
    readonly klasseAnlegen = output<void>();
    readonly alleKlassenLoeschen = output<void>();
}
