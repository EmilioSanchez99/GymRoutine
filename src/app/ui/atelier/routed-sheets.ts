import { Location } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';

interface Layer {
  dialog: HTMLDialogElement;
  trigger: HTMLElement;
  url: string;
}

@Injectable()
export class RoutedSheets {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly stack: Layer[] = [];
  private busy = false;
  private sequence = 0;

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationCancel || event instanceof NavigationError) this.busy = false;
      if (!(event instanceof NavigationEnd)) return;
      this.busy = false;
      const index = this.stack.findIndex(layer => layer.url === event.urlAfterRedirects);
      this.trim(index + 1);
    });
    inject(DestroyRef).onDestroy(() => this.trim(0));
  }

  async open(dialog: HTMLDialogElement, event: Event): Promise<void> {
    const trigger = event.currentTarget;
    if (this.busy || dialog.open || !(trigger instanceof HTMLElement)) return;
    this.busy = true;
    // Una entrada restaurada por Adelante no corresponde a una capa abierta.
    const current = this.router.parseUrl(this.router.url).queryParams['panel'];
    if (String(this.sequence + 1) === current) this.sequence++;
    const url = this.router.createUrlTree([], {
      queryParams: {panel: ++this.sequence}, queryParamsHandling: 'merge', preserveFragment: true,
    });
    const layer = {dialog, trigger, url: this.router.serializeUrl(url)};
    this.stack.push(layer);
    try {
      if (await this.router.navigateByUrl(url)) {
        if (this.stack.at(-1) === layer && dialog.isConnected) dialog.showModal();
      } else if (this.stack.at(-1) === layer) this.stack.pop();
    } catch (error) {
      if (this.stack.at(-1) === layer) this.stack.pop();
      throw error;
    } finally {
      this.busy = false;
    }
  }

  close(): void {
    if (this.busy || !this.stack.length) return;
    this.busy = true;
    this.location.back();
  }

  private trim(length: number): void {
    while (this.stack.length > length) {
      const layer = this.stack.pop()!;
      layer.dialog.close();
      if (layer.trigger.isConnected) layer.trigger.focus();
    }
  }
}
