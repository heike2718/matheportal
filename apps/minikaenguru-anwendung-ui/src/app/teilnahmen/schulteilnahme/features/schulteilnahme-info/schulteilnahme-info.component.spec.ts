import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AUSWERUNGSART } from '../../../model/teilnahme.model';
import { By } from '@angular/platform-browser';
import { SchulteilnahmeInfoComponent } from './schulteilnahme-info.component';
import { Schulteilnahme } from '../../model/schulteilnahme.model';

describe('TeilnahmeInfoComponent', () => {
    const teilnahme: Schulteilnahme = {
        angemeldetAm: '02.04.2026',
        angemeldetDurch: {
            schulkuerzel: 'S1234567',
            fullName: 'Leo Lemma',
        },
        anzahlKinder: 3,
        anzahlKlassen: 1,
        anzahlLoesungszettel: 2,
        auswertungsart: 'ONLINE',
        jahr: 2026,
        schule: {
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
        },
    };

    let component: SchulteilnahmeInfoComponent;
    let fixture: ComponentFixture<SchulteilnahmeInfoComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SchulteilnahmeInfoComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(SchulteilnahmeInfoComponent);
        component = fixture.componentInstance;

        fixture.componentRef.setInput('teilnahme', teilnahme);
        fixture.detectChanges();

        await fixture.whenStable();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should show the elements that are rendered independent of auswertungsart', () => {
        expect(component).toBeTruthy();

        const titleDe = fixture.debugElement.query(By.css('.schulteilnahme-info__title'));
        expect(titleDe.nativeElement.textContent.trim()).toBe('Aktueller Wettbewerb - 2026');

        const cardTitleDe = fixture.debugElement.query(By.css('[data-testid="card-title"]'));
        expect(cardTitleDe.nativeElement.textContent.trim()).toBe('Baumschule');

        const angemeldetAmDe = fixture.debugElement.query(By.css('[data-testid="angemeldet-am"]'));
        expect(angemeldetAmDe.nativeElement.textContent.trim()).toBe('02.04.2026');

        const anzahlLoesungszettelDe = fixture.debugElement.query(By.css('[data-testid="anzahl-loesungszettel"]'));
        expect(anzahlLoesungszettelDe.nativeElement.textContent.trim()).toBe('2');

        const angemeldetDurchDe = fixture.debugElement.query(By.css('[data-testid="angemeldet-durch"]'));
        expect(angemeldetDurchDe.nativeElement.textContent.trim()).toBe('Leo Lemma');
    });

    it('should not render angemeldetDurch when it is undefined', async () => {
        fixture.componentRef.setInput('teilnahme', { ...teilnahme, angemeldetDurch: undefined });
        fixture.detectChanges();

        await fixture.whenStable();

        const abschnittAngemeldetDurchDe = fixture.debugElement.query(
            By.css('[data-testid="abschnitt-angemeldet-durch"]')
        );
        expect(abschnittAngemeldetDurchDe).toBeFalsy();
    });

    describe('onlineauswertung', () => {
        it('should render the expected elements for an Online-Auswertung', () => {
            const auswertungsartDe = fixture.debugElement.query(By.css('[data-testid="auswertungsart"]'));
            expect(auswertungsartDe.nativeElement.textContent.trim()).toBe('Online-Auswertung');

            const anzahlKinderDe = fixture.debugElement.query(By.css('[data-testid="anzahl-kinder"]'));
            expect(anzahlKinderDe).toBeTruthy();
        });
    });

    describe('offlineauswertung', () => {
        it('should render the expected elements for an Offline-Auswertung', async () => {
            fixture.componentRef.setInput('teilnahme', { ...teilnahme, auswertungsart: AUSWERUNGSART.offline });
            fixture.detectChanges();

            await fixture.whenStable();

            const auswertungsartDe = fixture.debugElement.query(By.css('[data-testid="auswertungsart"]'));
            expect(auswertungsartDe.nativeElement.textContent.trim()).toBe('Offline-Auswertung');

            const anzahlKinderDe = fixture.debugElement.query(By.css('[data-testid="anzahl-kinder"]'));
            expect(anzahlKinderDe).toBe(null);
        });
    });

    // describe('Privatteilnahme', () => {
    //     const teilnahme: Teilnahme = {
    //         angemeldetAm: '02.04.2026',
    //         anzahlKinder: 3,
    //         anzahlKlassen: 0,
    //         anzahlLoesungszettel: 2,
    //         auswertungsart: 'ONLINE',
    //         durchfuehrungsart: 'PRIVAT',
    //         jahr: 2026,
    //         kuerzel: 'P123456789',
    //     };

    //     beforeEach(async () => {
    //         fixture.componentRef.setInput('teilnahme', teilnahme);
    //         fixture.detectChanges();

    //         await fixture.whenStable();
    //     });

    //     it('should render the expected elements of a Privatteilnahme', () => {
    //         const subtitleDe = fixture.debugElement.query(By.css('.teilnahme-info__subtitle'));
    //         expect(subtitleDe.nativeElement.textContent.trim()).toBe('Privatteilnahme');
    //     });
    // });
});
