import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BRANDING_CONTEXT, ConfirmDialogData, ConfirmDialogOutcome } from '@matheportal/shared-components-model';

@Component({
    templateUrl: './confirm-dialog.component.html',
    styleUrl: './confirm-dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[attr.data-brand]': 'branding.context',
    },
})
export class ConfirmDialogComponent {
    readonly branding = inject(BRANDING_CONTEXT);
    readonly data = inject<ConfirmDialogData>(DIALOG_DATA);

    private readonly dialogRef = inject<DialogRef<ConfirmDialogOutcome>>(DialogRef);

    antworten(confirmed: boolean): void {
        this.dialogRef.close({ confirmed });
    }
}
