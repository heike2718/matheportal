import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Privatteilnahme } from '../../model/privatteilnahme.model';

export const PrivatteilnahmeActions = createActionGroup({
    source: 'MKA Privatteilnahme',
    events: {
        ensurePrivatteilnahmeGeladen: emptyProps(),
        privatteilnahmeLaden: emptyProps(),
        teilnahmeGeladen: props<{ teilnahme: Privatteilnahme }>(),
        teilnahmeLadenFailed: props<{ error: Error }>(),
        privatteilnahmeAnmelden: emptyProps(),
        teilnahmeAngemeldet: props<{ teilnahme: Privatteilnahme }>(),
        teilnahmeAnmeldenFailed: props<{ error: Error }>(),
    },
});
