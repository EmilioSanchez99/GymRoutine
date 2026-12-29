import { Catalog } from './catalog';
import { DeviceTheme } from '../../device-theme';
import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@angular/aria/menu';
import { OverlayModule } from '@angular/cdk/overlay';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { afterNextRender, Component, computed, DestroyRef, inject, Injector, signal, TemplateRef, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Quantity, SessionDock, SetRow, ExerciseOrder, SaveState } from './controls';

@Component({
  host: { '(window:popstate)': 'back()' },
  selector: 'app-atelier-lab',
  imports: [Catalog, FormsModule, Quantity, SessionDock, SetRow, ExerciseOrder, Menu, MenuContent, MenuItem, MenuTrigger, OverlayModule, DialogModule],
  templateUrl: './atelier-lab.html',
})
export class AtelierLab {
  private readonly dialog = inject(Dialog);

  readonly viewportHeight = signal(window.visualViewport?.height);

  constructor() {
    const update = () => this.systemDark.set(this.media.matches);
    this.media.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => this.media.removeEventListener('change', update));
    const viewport = window.visualViewport;
    const injector = inject(Injector);
    const resize = () => {
      this.viewportHeight.set(viewport?.height);
      if (document.activeElement instanceof HTMLInputElement) {
        afterNextRender(() => {
          document.activeElement?.scrollIntoView({block: 'center'});
        }, {injector});
      }
    };
    viewport?.addEventListener('resize', resize);
    inject(DestroyRef).onDestroy(() => viewport?.removeEventListener('resize', resize));
  }

  readonly theme = inject(DeviceTheme);
  readonly catalog = new URLSearchParams(location.search).has('catalog');
  readonly foundations = new URLSearchParams(location.search).has('fundamentos');
  private readonly media = matchMedia('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.media.matches);
  readonly dark = computed(() => this.theme.theme() === 'system' ? this.systemDark() : this.theme.theme() === 'dark');
  readonly weight = signal('60');
  readonly reps = signal('10');
  readonly step = signal(2.5);
  readonly failNext = signal(false);
  readonly state = signal<SaveState>('draft');
  readonly minimized = signal(false);
  readonly exercises = signal([{id:'pull',name:'Jalón al pecho'}, {id:'row',name:'Remo sentado'}, {id:'press',name:'Press de hombro'}]);
  readonly announcement = signal('');
  readonly invalidWeight = computed(() => this.error() && this.number(this.weight()) === null ? 'Revisa el peso.' : '');
  readonly invalidReps = computed(() => {
    const value = this.number(this.reps());
    return this.error() && (!value || !Number.isInteger(value)) ? 'Introduce al menos 1 repetición.' : '';
  });
  readonly error = signal('');
  readonly seriesMenu = viewChild<Menu<string>>('seriesMenu');

  readonly locked = computed(() => this.state() === 'saving' || this.state() === 'confirmed');
  private menuOpen = false;

  menuAttached(trigger: MenuTrigger<string>): void {
    this.menuOpen = true;
    this.remember(() => {
      this.menuOpen = false;
      trigger.close();
      trigger.element.focus();
    });
  }

  menuDetached(): void {
    if (this.menuOpen) {
      this.menuOpen = false;
      this.dismissed();
    }
  }

  private readonly layers: (() => void)[] = [];

  private remember(close: () => void): void {
    this.layers.push(close);
    history.pushState({ atelier: this.layers.length }, '');
  }

  private returning = false;

  back(): void {
    if (this.layers.length <= (history.state?.atelier ?? 0)) return;
    this.returning = true;
    try {
      this.layers.pop()?.();
    } finally {
      this.returning = false;
    }
  }

  dismissed(): void {
    if (!this.returning && this.layers.length) {
      this.layers.pop();
      history.back();
    }
  }

  toggleDock(): void {
    if (this.minimized()) {
      this.minimized.set(false);
      this.dismissed();
    } else {
      this.minimized.set(true);
      this.remember(() => this.minimized.set(false));
    }
  }

  selectAction(action: unknown, sheet: HTMLDialogElement): void {
    if (action === 'confirm') {
      void this.confirm();
      return;
    }
    if (action !== 'options') return;
    sheet.showModal();
    const close = () => {
      sheet.onclose = null;
      sheet.close();
    };
    // Sustituir la entrada del menú evita volver a un menú ya cerrado.
    if (this.menuOpen) {
      this.menuOpen = false;
      this.layers[this.layers.length - 1] = close;
    } else {
      this.remember(close);
    }
    sheet.onclose = () => this.dismissed();
  }

  openCdk(content: TemplateRef<unknown>, trigger: HTMLButtonElement): void {
    const ref = this.dialog.open(content, {
      ariaLabel: 'Técnica de jalón al pecho',
      autoFocus: 'first-tabbable',
      restoreFocus: trigger,
      closeOnNavigation: false,
      width: 'min(28rem, calc(100vw - 2rem))',
    });
    this.remember(() => ref.close());
    ref.closed.subscribe(() => this.dismissed());
  }

  adjust(field: 'weight' | 'reps', units: number): void {
    const current = this[field];
    const value = this.number(current());
    if (value === null || (field === 'reps' && !Number.isInteger(value))) {
      this.error.set('Revisa el valor antes de ajustarlo.');
      return;
    }
    this.error.set('');
    const step = field === 'weight' ? this.step() : 1;
    current.set(String(Math.max(0, Math.round((value + units * step) * 100) / 100)));
  }

  async confirm(): Promise<void> {
    if (this.locked()) return;

    const weight = this.number(this.weight());
    const reps = this.number(this.reps());
    if (weight === null || reps === null || !Number.isInteger(reps) || reps < 1) {
      this.error.set('Introduce un peso igual o superior a cero y repeticiones enteras positivas.');
      return;
    }

    this.error.set('');
    this.state.set('saving');
    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    if (this.failNext()) {
      this.failNext.set(false);
      this.state.set('error');
      this.error.set('Error de guardado simulado. Puedes volver a intentarlo.');
      return;
    }
    this.state.set('confirmed');
  }

  move([from, to]: [number, number]): void {
    if (to < 0 || to >= this.exercises().length || from === to) return;

    const order = [...this.exercises()];
    const exercise = order[from];
    moveItemInArray(order, from, to);
    this.exercises.set(order);
    this.announcement.set(exercise.name + ', posición ' + (to + 1) + ' de ' + order.length);
  }

  private number(raw: string): number | null {
    if (!/^\d+(?:[.,]\d+)?$/.test(raw.trim())) return null;
    const value = Number(raw.replace(',', '.'));
    return Number.isFinite(value) ? value : null;
  }
}
