import { Component, input, output } from '@angular/core';

@Component({
    selector: 'app-confirm-dialog',
    templateUrl: './confirm-dialog.html',
    styleUrl: './confirm-dialog.css',
    host: {
        '(document:keydown.escape)': 'cancelled.emit()',
    },
})
export class ConfirmDialog {
    readonly title = input.required<string>();
    readonly message = input.required<string>();
    readonly confirmLabel = input('Confirm');
    readonly cancelLabel = input('Cancel');
    readonly danger = input(false);

    readonly confirmed = output<void>();
    readonly cancelled = output<void>();

    onOutsideClick(event: MouseEvent): void {
        if (event.target === event.currentTarget) {
            this.cancelled.emit();
        }
    }
}