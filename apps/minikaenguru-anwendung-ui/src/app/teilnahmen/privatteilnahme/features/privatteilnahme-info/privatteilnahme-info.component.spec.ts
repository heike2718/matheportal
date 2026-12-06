import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrivatteilnahmeInfoComponent } from './privatteilnahme-info.component';

describe('PrivatteilnahmeInfoComponent', () => {
    let component: PrivatteilnahmeInfoComponent;
    let fixture: ComponentFixture<PrivatteilnahmeInfoComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PrivatteilnahmeInfoComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PrivatteilnahmeInfoComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
