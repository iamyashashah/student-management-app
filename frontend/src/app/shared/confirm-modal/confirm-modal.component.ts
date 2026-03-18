import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    <div class="modal-backdrop" (click)="onCancel()">
      <div class="modal-panel confirm-panel" (click)="$event.stopPropagation()">
        <div class="confirm-icon">
          <span>⚠</span>
        </div>
        <div class="confirm-content">
          <h3>{{ title }}</h3>
          <p>{{ message }}</p>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-secondary" (click)="onCancel()">Cancel</button>
          <button class="btn btn-danger" (click)="onConfirm()">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-panel {
      max-width: 420px;
      padding: 32px;
      text-align: center;
    }

    .confirm-icon {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: rgba(251, 113, 133, 0.12);
      border: 1px solid rgba(251, 113, 133, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 1.5rem;
      color: var(--accent-rose);
    }

    .confirm-content {
      h3 {
        font-family: var(--font-display);
        font-size: 1.25rem;
        color: var(--text-primary);
        margin-bottom: 10px;
      }
      p {
        color: var(--text-secondary);
        font-size: 0.9375rem;
        line-height: 1.5;
      }
    }

    .confirm-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-top: 28px;
    }
  `]
})
export class ConfirmModalComponent {
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() { this.confirmed.emit(); }
  onCancel() { this.cancelled.emit(); }
}
