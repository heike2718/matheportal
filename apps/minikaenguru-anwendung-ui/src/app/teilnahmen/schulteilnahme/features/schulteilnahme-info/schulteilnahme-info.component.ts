import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Schulteilnahme } from '../../model/schulteilnahme.model';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'mka-schulteilnahme-info',
    imports: [MatCardModule],
    templateUrl: './schulteilnahme-info.component.html',
    styleUrl: './schulteilnahme-info.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchulteilnahmeInfoComponent {
    readonly teilnahme = input.required<Schulteilnahme>();
}
