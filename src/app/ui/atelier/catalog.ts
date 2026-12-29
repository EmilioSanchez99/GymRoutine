import { RoutedSheets } from './routed-sheets';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Action, AtelierDock, AtelierHeader, AtelierNav, Field, ListRow, Metric, Notice, SetTable, ViewState } from './primitives';

@Component({
  providers:[RoutedSheets],
  selector:'app-atelier-catalog',
  imports:[Action, AtelierDock, AtelierHeader, AtelierNav, Field, ListRow, Metric, Notice, SetTable, ViewState],
  templateUrl:'./catalog.html',
})
export class Catalog {
  readonly layers = inject(RoutedSheets);
  private readonly router = inject(Router);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);
  readonly view = () => this.params()?.get('catalog') ?? 'loading';
  readonly links = ['loading','validation','set','syncError'].map((view,i) =>
    ({path:'?catalog='+view,title:['Carga','Campos','Series','Error'][i]}));
  readonly current = signal('2');
  readonly message = signal('Laboratorio local');
  readonly rows = ['Completada','Actual','Pendiente','Extra','Calentamiento','Fallo'].map((status,i) => ({
    id:String(i+1), label:String(i+1), status, previous:'57,5 kg', load:i ? '—' : '60 kg', amount:i ? '—' : '10', drop:i===3,
  }));
  filtered() { return this.rows.filter(row => row.status === this.filter()); }
  readonly filter = signal('Todo');
  readonly reps = signal('0');
  readonly locked = signal(false);
  readonly fields = ['text','search','date','range'];
  readonly labels = ['Nombre','Buscar','Fecha','Intensidad'];
  go(url:string):void { void this.router.navigateByUrl('/'+url); }
}
