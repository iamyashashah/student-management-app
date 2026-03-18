import { Injectable, signal } from '@angular/core';
import { Toast, ToastType } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);

  show(message: string, type: ToastType = 'info') {
    const id = Math.random().toString(36).slice(2); //Can use crypto.randomUUID() instead Math.random()
    const toast: Toast = { id, message, type };
    this.toasts.update(t => [...t, toast]);
    setTimeout(() => this.remove(id), 3500);
  }

  success(message: string) { this.show(message, 'success'); }
  error(message: string) { this.show(message, 'error'); }
  info(message: string) { this.show(message, 'info'); }

  remove(id: string) {
    this.toasts.update(t => t.filter(toast => toast.id !== id));
  }
}