import { Component, Directive, input, output } from '@angular/core';

@Directive({
  selector: 'button[grButton]',
  host: {
    '[attr.data-action]': 'grButton()', '[disabled]': 'busy() || disabled()',
    '[attr.aria-busy]': 'busy() || null', '[attr.type]': 'type()',
  },
})
export class Action {
  readonly grButton = input<'primary'|'secondary'|'tertiary'|'danger'>('secondary');
  readonly type = input<'button'|'submit'>('button');
  readonly disabled = input(false);
  readonly busy = input(false);
}

@Component({
  selector: 'gr-field',
  template: `
    <label [for]="idFor()">{{ label() }}</label>
    <ng-content/>
    <small [id]="idFor() + '-help'" [class.error]="!!error()">{{ error() || hint() }}</small>`,
})
export class Field {
  readonly idFor = input.required<string>();
  readonly label = input.required<string>();
  readonly error = input('');
  readonly hint = input('');
}

@Component({
  selector: 'gr-notice',
  template: `
    <div [attr.role]="critical() ? 'alert' : 'status'" [class.error]="critical()">
      <strong><span aria-hidden="true">{{ critical() ? '!' : '·' }}</span> {{ message() }}</strong>
      <ng-content/>
    </div>`,
})
export class Notice {
  readonly critical = input(false);
  readonly message = input.required<string>();
}

@Component({
  selector: 'gr-state',
  template: `
    <gr-notice [critical]="kind() === 'error'" [message]="message()"/>
    @if (kind() === 'loading') { <div class="skeleton" aria-hidden="true"></div> }
    <ng-content/>
    @if (action()) {
      <button grButton="secondary" (click)="request.emit()">{{ action() }}</button>
    }`,
  imports: [Notice, Action],
})
export class ViewState {
  readonly kind = input.required<'loading'|'empty'|'error'>();
  readonly message = input.required<string>();
  readonly action = input('');
  readonly request = output<void>();
}

@Component({
  selector: 'gr-header',
  template: `
    <header>
      @if (back()) { <button grButton="tertiary" aria-label="Volver" (click)="previous.emit()">←</button> }
      <span class="wordmark">GymRoutine.</span>
      <button grButton="tertiary" aria-label="Perfil" (click)="profile.emit()">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 21c0-8 14-8 14 0"/></svg>
      </button>
    </header>`,
  imports: [Action],
})
export class AtelierHeader {
  readonly back = input(false);
  readonly previous = output<void>();
  readonly profile = output<void>();
}

@Component({
  selector: 'gr-nav',
  template: `
    <nav [attr.aria-label]="label()">
      @for (link of links(); track link.path) {
        <a [href]="link.path" [attr.aria-current]="link.path === active() ? 'page' : null"
          (click)="activate($event,link.path)">{{ link.title }}</a>
      }
    </nav>`,
})
export class AtelierNav {
  readonly label = input('Principal');
  readonly links = input.required<readonly {path:string; title:string}[]>();
  readonly active = input.required<string>();
  readonly navigate = output<string>();
  activate(event: MouseEvent, path: string): void {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.navigate.emit(path);
  }
}

@Component({
  selector: 'gr-metric',
  template: `<small>{{ label() }}</small><strong>{{ value() ?? 'Sin datos' }}</strong>
    @if (value() !== null) { <span> {{ unit() }}</span> }`,
})
export class Metric {
  readonly label = input.required<string>();
  readonly value = input.required<string|number|null>();
  readonly unit = input('');
}

@Component({
  selector: 'gr-row',
  imports: [Action],
  template: `
    <button grButton="tertiary" (click)="choose.emit()">
      <ng-content/>{{ title() }} <small>{{ detail() }}</small>
    </button>`,
})
export class ListRow {
  readonly title = input.required<string>();
  readonly detail = input.required<string>();
  readonly choose = output<void>();
}

export type SetItem = {
  id: string; label: string; status: string; previous: string; load: string; amount: string; drop?: boolean;
};

@Component({
  selector: 'gr-sets',
  imports: [Action],
  template: `
    <div class="tiles">
      @for (row of rows(); track row.id) {
        <button grButton="tertiary" [attr.aria-current]="row.id === current() ? 'step' : null"
          (click)="selectSet.emit(row.id)">{{ row.label }} · {{ row.status }}</button>
      }
    </div>
    <div class="set-table">
      <table>
        <caption>{{ caption() }}</caption>
        <thead><tr><th scope="col">Serie</th><th scope="col">Anterior</th>
          <th scope="col">Carga</th><th scope="col">Reps/s</th><th scope="col">Estado</th></tr></thead>
        <tbody>
          @for (row of rows(); track row.id) {
            <tr [class.current]="row.id === current()">
              <th scope="row"><button grButton="tertiary" (click)="edit.emit(row.id)"
                [attr.aria-label]="'Editar ' + row.label">{{ row.drop ? '↳ ' : '' }}{{ row.label }}</button></th>
              <td>{{ row.previous }}</td><td>{{ row.load }}</td><td>{{ row.amount }}</td><td>{{ row.status }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>`,
})
export class SetTable {
  readonly rows = input.required<readonly SetItem[]>();
  readonly current = input.required<string>();
  readonly caption = input.required<string>();
  readonly selectSet = output<string>();
  readonly edit = output<string>();
}

@Component({
  selector: 'gr-dock',
  imports: [Action],
  template: `
    <aside class="dock" aria-label="Entrenamiento activo">
      <button grButton="primary" [busy]="busy()" (click)="continueSession.emit()">{{ action() }}</button>
      <small>{{ status() }}</small>
      <button grButton="tertiary" (click)="list.emit()">Ver ejercicios</button>
      <button grButton="tertiary" (click)="menu.emit()">Opciones de sesión</button>
    </aside>`,
})
export class AtelierDock {
  readonly action = input.required<string>();
  readonly status = input.required<string>();
  readonly busy = input(false);
  readonly continueSession = output<void>();
  readonly list = output<void>();
  readonly menu = output<void>();
}
