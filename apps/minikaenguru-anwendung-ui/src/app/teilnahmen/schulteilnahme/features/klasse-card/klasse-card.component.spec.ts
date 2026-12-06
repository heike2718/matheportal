import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Klasse } from '../../model/schulteilnahme.model';
import { KlasseCardComponent } from './klasse-card.component';

describe('KlasseCardComponent', () => {
    const klasse: Klasse = {
        uuid: 'K-1',
        schulkuerzel: 'S-1',
        name: '1a',
        anzahlKinder: 2,
        anzahlLoesungszettel: 0,
        version: 0,
    };

    const actions = [
        {
            output: 'klasseSelected',
            testId: 'btn-kinder-verwalten',
            label: 'Kinder verwalten',
        },
        {
            output: 'klasseUmbenennen',
            testId: 'btn-klasse-umbenennen',
            label: 'Umbenennen',
        },
        {
            output: 'klasseLoeschen',
            testId: 'btn-klasse-loeschen',
            label: 'Löschen',
        },
    ] as const;

    let component: KlasseCardComponent;
    let fixture: ComponentFixture<KlasseCardComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [KlasseCardComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(KlasseCardComponent);
        component = fixture.componentInstance;

        fixture.componentRef.setInput('klasse', klasse);

        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should show the name of the klasse', () => {
        const nameDe = fixture.debugElement.query(By.css('.mka-klasse-card__name'));

        expect(nameDe).toBeTruthy();
        expect(nameDe.nativeElement.textContent.trim()).toBe('1a');
    });

    it('should show correct anzahl Kinder text', () => {
        const anzahlKinderDe = fixture.debugElement.query(By.css('[data-testid="anzahl-kinder"]'));

        expect(anzahlKinderDe).toBeTruthy();
        expect(anzahlKinderDe.nativeElement.textContent.trim()).toBe('2 Kinder');
    });

    it('should show correct anzahl Kinder text when there is one kind', async () => {
        fixture.componentRef.setInput('klasse', { ...klasse, anzahlKinder: 1 });

        fixture.detectChanges();
        await fixture.whenStable();

        const anzahlKinderDe = fixture.debugElement.query(By.css('[data-testid="anzahl-kinder"]'));

        expect(anzahlKinderDe).toBeTruthy();
        expect(anzahlKinderDe.nativeElement.textContent.trim()).toBe('1 Kind');
    });

    it.each(actions)('should emit only $output when $label is clicked', ({ output, testId, label }) => {
        const spies = {
            klasseSelected: vi.spyOn(component.klasseSelected, 'emit'),
            klasseUmbenennen: vi.spyOn(component.klasseUmbenennen, 'emit'),
            klasseLoeschen: vi.spyOn(component.klasseLoeschen, 'emit'),
        };

        const buttonDe = fixture.debugElement.query(By.css(`[data-testid="${testId}"]`));

        expect(buttonDe).toBeTruthy();
        expect(buttonDe.nativeElement.type).toBe('button');
        expect(buttonDe.nativeElement.textContent).toContain(label);

        buttonDe.nativeElement.click();

        expect(spies[output]).toHaveBeenCalledExactlyOnceWith(klasse);

        for (const action of actions) {
            if (action.output !== output) {
                expect(spies[action.output]).not.toHaveBeenCalled();
            }
        }
    });

    it('should not emit any action when the card heading is clicked', () => {
        const selectedSpy = vi.spyOn(component.klasseSelected, 'emit');
        const umbenennenSpy = vi.spyOn(component.klasseUmbenennen, 'emit');
        const loeschenSpy = vi.spyOn(component.klasseLoeschen, 'emit');

        const nameDe = fixture.debugElement.query(By.css('.mka-klasse-card__name'));

        nameDe.nativeElement.click();

        expect(selectedSpy).not.toHaveBeenCalled();
        expect(umbenennenSpy).not.toHaveBeenCalled();
        expect(loeschenSpy).not.toHaveBeenCalled();
    });

    it.each(actions)('should emit the updated klasse through $output when the input changes', ({ output, testId }) => {
        const updatedKlasse: Klasse = {
            ...klasse,
            name: '1b',
            anzahlKinder: 12,
            anzahlLoesungszettel: 8,
            version: 1,
        };
        const emitSpy = vi.spyOn(component[output], 'emit');

        fixture.componentRef.setInput('klasse', updatedKlasse);
        fixture.detectChanges();

        const nameDe = fixture.debugElement.query(By.css('.mka-klasse-card__name'));
        expect(nameDe.nativeElement.textContent.trim()).toBe('1b');

        const buttonDe = fixture.debugElement.query(By.css(`[data-testid="${testId}"]`));
        buttonDe.nativeElement.click();

        expect(emitSpy).toHaveBeenCalledExactlyOnceWith(updatedKlasse);
    });
});
