import { DIALOG_DATA, Dialog, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
    BRANDING_CONTEXT,
    BrandingContext,
    ConfirmDialogData,
    ConfirmDialogOutcome,
} from '@matheportal/shared-components-model';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
    template: '',
})
class DialogTestHostComponent {}

describe('ConfirmDialogComponent', () => {
    let fixture: ComponentFixture<ConfirmDialogComponent>;

    const data: ConfirmDialogData = {
        question: 'Möchten Sie das wirklich tun?',
    };

    const branding: BrandingContext = {
        context: 'raetselbaukasten',
    };

    const dialogRefMock = {
        close: vi.fn(),
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        await TestBed.configureTestingModule({
            imports: [ConfirmDialogComponent],
            providers: [
                { provide: DIALOG_DATA, useValue: data },
                { provide: BRANDING_CONTEXT, useValue: branding },
                { provide: DialogRef, useValue: dialogRefMock },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ConfirmDialogComponent);
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('shows the question from DIALOG_DATA', () => {
        const question: HTMLParagraphElement = fixture.nativeElement.querySelector('.confirm-dialog__question');

        expect(question.textContent?.trim()).toBe('Möchten Sie das wirklich tun?');
    });

    it('sets the provided branding on the component host', () => {
        const host: HTMLElement = fixture.nativeElement;

        expect(host.getAttribute('data-brand')).toBe('raetselbaukasten');
    });

    it('shows Nein before Ja in DOM order', () => {
        const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');

        expect(Array.from(buttons, button => button.textContent?.trim())).toEqual(['Nein', 'Ja']);
    });

    it('does not close the dialog on initialization', () => {
        expect(dialogRefMock.close).not.toHaveBeenCalled();
    });

    it.each([
        { testId: 'confirm-no-btn', confirmed: false },
        { testId: 'confirm-yes-btn', confirmed: true },
    ])('closes with confirmed=$confirmed when $testId is clicked', ({ testId, confirmed }) => {
        const button: HTMLButtonElement = fixture.nativeElement.querySelector(`[data-testid="${testId}"]`);

        button.click();

        expect(dialogRefMock.close).toHaveBeenCalledOnce();
        expect(dialogRefMock.close).toHaveBeenCalledWith({ confirmed });
    });
});

describe('ConfirmDialogComponent in a CDK dialog', () => {
    let fixture: ComponentFixture<DialogTestHostComponent>;
    let dialog: Dialog;
    let overlayContainer: OverlayContainer;
    let dialogRef: DialogRef<ConfirmDialogOutcome, ConfirmDialogComponent>;

    const data: ConfirmDialogData = {
        question: 'Möchten Sie das wirklich tun?',
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DialogModule, DialogTestHostComponent, ConfirmDialogComponent],
            providers: [
                {
                    provide: BRANDING_CONTEXT,
                    useValue: { context: 'minikaenguru' } satisfies BrandingContext,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(DialogTestHostComponent);
        fixture.detectChanges();

        dialog = TestBed.inject(Dialog);
        overlayContainer = TestBed.inject(OverlayContainer);

        dialogRef = dialog.open<ConfirmDialogOutcome, ConfirmDialogData, ConfirmDialogComponent>(
            ConfirmDialogComponent,
            {
                data,
                hasBackdrop: true,
                disableClose: true,
                closeOnNavigation: false,
                autoFocus: '[data-testid="confirm-no-btn"]',
                ariaLabel: 'Bitte bestätigen',
            }
        );

        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        dialog.closeAll();
        overlayContainer.ngOnDestroy();
    });

    it('initially focuses the Nein button', () => {
        const button = overlayContainer
            .getContainerElement()
            .querySelector<HTMLButtonElement>('[data-testid="confirm-no-btn"]');

        expect(button).not.toBeNull();
        expect(document.activeElement).toBe(button);
    });

    it('does not close when the backdrop is clicked', async () => {
        const closed = vi.fn();
        const subscription = dialogRef.closed.subscribe(closed);
        const backdrop = overlayContainer.getContainerElement().querySelector<HTMLElement>('.cdk-overlay-backdrop');

        expect(backdrop).not.toBeNull();
        backdrop!.click();
        await fixture.whenStable();

        expect(closed).not.toHaveBeenCalled();
        expect(dialog.openDialogs).toContain(dialogRef);

        subscription.unsubscribe();
    });

    it('does not close when Escape is pressed', async () => {
        const closed = vi.fn();
        const subscription = dialogRef.closed.subscribe(closed);
        const button = overlayContainer
            .getContainerElement()
            .querySelector<HTMLButtonElement>('[data-testid="confirm-no-btn"]');

        expect(button).not.toBeNull();
        button!.dispatchEvent(
            new KeyboardEvent('keydown', {
                key: 'Escape',
                keyCode: 27,
                bubbles: true,
            })
        );
        await fixture.whenStable();

        expect(closed).not.toHaveBeenCalled();
        expect(dialog.openDialogs).toContain(dialogRef);

        subscription.unsubscribe();
    });
});
