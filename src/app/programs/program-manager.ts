import { matchesExercise } from './catalog-search';
import { Component, inject, input, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { RoutineStore } from '../workouts/routine-store';
import { weekdays } from '../workouts/month-plan';
import type { Exercise } from '../workouts/account-database';
import {
  newProgram,
  newDay,
  newTarget,
  duplicateDay,
  duplicateProgram,
  orderedProgram,
  type Program,
  type ProgramDay,
  type Target,
  type LibraryRow,
  type ProgramDraft,
} from './program';
import {
  privateExercise,
  writeLibrary,
  rebaseLibrary,
  loadProgramDraft,
  saveProgramDraft,
  clearProgramDraft,
} from './program-repository';
import { ProgramTargetEditor } from './target-editor';

@Component({
  selector: 'app-program-manager',
  imports: [FormsModule, RouterLink, ProgramTargetEditor],
  templateUrl: './program-manager.html',
  styleUrl: './program-manager.scss',
})
export class ProgramManager implements OnInit {
  readonly addExercise = input<string | null>(null);
  protected readonly store = inject(RoutineStore);
  private readonly router = inject(Router);
  private readonly db = this.store.accountForTraining()!;
  protected readonly weekdays = weekdays;
  protected draft: ProgramDraft | null = null;
  protected pendingDraft: ProgramDraft | null = null;
  protected quick = false;
  protected message = signal('');
  protected failure = signal('');
  protected busy = false;
  protected ready = signal(false);
  protected search = '';
  protected muscle = '';
  protected equipment = '';
  protected selected = new Map<string, Exercise>();
  protected deleting = '';
  protected personalOpen = false;
  protected custom = privateExercise('', '', '', '', 'reps', '', 'variant');
  protected customVersion = 0;
  protected confirmDiscard = false;
  protected get view() {
    return this.store.view()!;
  }
  protected get day() {
    return this.draft?.program.days[this.draft.index];
  }
  protected get program() {
    return this.draft!.program;
  }
  protected get exercises() {
    return this.view.availableExercises;
  }
  protected get groups() {
    return [...new Set(this.exercises.map((e) => e.catalog_details?.muscle_group).filter(Boolean))].sort();
  }
  protected get equipmentList() {
    return [...new Set(this.exercises.map((e) => e.catalog_details?.equipment).filter(Boolean))].sort();
  }
  protected filtered() {
    return this.exercises.filter((exercise) =>
      matchesExercise(exercise, this.search, this.muscle, this.equipment),
    );
  }
  protected name(id: string) {
    return this.exercises.find((e) => e.id === id)?.name ?? this.archivedName(id) ?? 'Ejercicio archivado';
  }
  private archivedName(id: string) {
    const value = this.view.libraryRecords.find((r) => r.id === id)?.value;
    return value?.kind === 'exercise' ? value.exercise.name : undefined;
  }
  protected version(id: string) {
    return this.view.libraryRecords.find((r) => r.id === id)?.version ?? 0;
  }
  async ngOnInit() {
    try {
      this.pendingDraft = await loadProgramDraft(this.db);
      if (this.addExercise()) {
        const dest =
          this.view.programs.find((p) => p.id === this.view.selectedProgram) ?? this.view.programs[0];
        if (dest) this.destination(dest.id);
        else if (!this.pendingDraft) this.edit();
      }
    } catch {
      this.failure.set('No se pudo recuperar el borrador.');
    }
    this.ready.set(true);
  }
  protected persist() {
    if (!this.draft || this.quick) return;
    try {
      saveProgramDraft(this.db, this.draft);
      this.pendingDraft = structuredClone(this.draft);
    } catch {
      this.failure.set('No se pudo guardar el borrador en este dispositivo.');
    }
  }
  protected edit(source?: Program) {
    if (this.pendingDraft && !this.draft) {
      this.message.set('Continúa o descarta el borrador guardado antes de empezar otra edición.');
      return;
    }
    const program = source ? structuredClone(source) : newProgram();
    this.quick = false;
    this.draft = {
      program,
      step: 1,
      index: 0,
      version: this.version(program.id),
      activeVersion: this.version(this.db.owner),
      activate: this.view.selectedProgram === program.id,
    };
    this.message.set('');
    this.failure.set('');
    void this.persist();
  }
  protected destination(id: string) {
    const p = this.view.programs.find((r) => r.id === id);
    if (!p) return;
    this.quick = true;
    this.draft = {
      program: structuredClone(p),
      index: 0,
      step: 3,
      version: this.version(id),
      activeVersion: this.version(this.db.owner),
      activate: false,
    };
    this.quickDay(0);
  }
  protected quickDay(index: number) {
    const p = this.view.programs.find((r) => r.id === this.program.id);
    const exercise = this.exercises.find((e) => e.id === this.addExercise());
    if (!p?.days[index] || !exercise) {
      this.failure.set('El destino o el ejercicio ya no está disponible.');
      this.draft = null;
      this.quick = false;
      return;
    }
    this.draft!.program = structuredClone(p);
    this.draft!.index = index;
    this.draft!.program.days[index].entries.push(newTarget(this.draft!.program.days[index], exercise));
  }
  protected resume() {
    this.draft = structuredClone(this.pendingDraft);
    this.confirmDiscard = false;
    this.quick = false;
  }
  protected async discard() {
    try {
      clearProgramDraft(this.db, this.pendingDraft?.stamp);
      this.pendingDraft = null;
      this.draft = null;
      this.confirmDiscard = false;
      this.message.set('Borrador descartado.');
    } catch {
      this.failure.set('No se pudo descartar el borrador.');
    }
  }
  protected step(n: number) {
    this.draft!.step = n;
    this.selected.clear();
    void this.persist();
  }
  protected addDay() {
    const day = newDay(this.db.owner, this.program);
    if (!this.program.days.length && this.addExercise()) {
      const e = this.exercises.find((x) => x.id === this.addExercise());
      if (e) day.entries.push(newTarget(day, e));
    }
    this.program.days.push(day);
    this.draft!.index = this.program.days.length - 1;
    void this.persist();
  }
  protected copyDay(d: ProgramDay) {
    const copy = duplicateDay(d, this.program.id);
    copy.name += ' (copia)';
    this.program.days.push(copy);
    void this.persist();
  }
  protected removeDay(d: ProgramDay) {
    this.program.days = this.program.days.filter((x) => x.id !== d.id);
    this.program.week = this.program.week.filter((s) => s.day_id !== d.id);
    this.draft!.index = 0;
    void this.persist();
  }
  protected move<T>(rows: T[], index: number, delta: number) {
    const next = index + delta;
    if (next < 0 || next >= rows.length) return;
    [rows[index], rows[next]] = [rows[next], rows[index]];
    void this.persist();
  }
  protected pick(id: string, checked: boolean) {
    const exercise = this.exercises.find((e) => e.id === id);
    if (checked && exercise) this.selected.set(id, exercise);
    else this.selected.delete(id);
  }
  protected addSelected() {
    if (!this.day) return;
    for (const exercise of this.selected.values()) this.day.entries.push(newTarget(this.day, exercise));
    this.selected.clear();
    void this.persist();
  }
  protected replace(entry: Target, id: string) {
    const e = this.exercises.find((x) => x.id === id);
    if (!e || !this.day) return;
    Object.assign(entry, newTarget(this.day, e));
    void this.persist();
  }
  protected copyEntry(e: Target, target: string) {
    const d = this.program.days.find((x) => x.id === target);
    if (d) {
      d.entries.push({ ...e, id: crypto.randomUUID(), day_id: d.id });
      void this.persist();
    }
  }
  protected scheduled(day: string, weekday: number) {
    return this.program.week.some((w) => w.day_id === day && w.weekday === weekday);
  }
  protected schedule(d: ProgramDay, weekday: number, enabled: boolean) {
    if (enabled && !this.scheduled(d.id, weekday))
      this.program.week.push({
        id: crypto.randomUUID(),
        user_id: this.db.owner,
        day_id: d.id,
        weekday,
        position: 1 + this.program.week.filter((s) => s.weekday === weekday).length,
        activity: 'gym',
        detail: '',
      });
    if (!enabled)
      this.program.week = this.program.week.filter((s) => s.day_id !== d.id || s.weekday !== weekday);
    void this.persist();
  }
  protected scheduledNames(weekday: number) {
    return (
      this.program.days
        .filter((d) => this.scheduled(d.id, weekday))
        .map((d) => d.name)
        .join(', ') || 'Sin entrenamiento programado'
    );
  }
  protected async start(id: string) {
    if (this.view.active && this.view.active.dayId !== id) {
      this.failure.set('Hay un entrenamiento en curso. Finalízalo antes de iniciar otro.');
      return;
    }
    await this.store.start(id);
    if (!this.store.error()) await this.router.navigateByUrl('/entrenamientos');
  }
  protected slots(p: Program) {
    return (
      this.weekdays
        .filter((_, i) => p.week.some((s) => s.weekday === i + 1 && s.activity === 'gym'))
        .join(', ') || 'Sin planificación semanal'
    );
  }
  protected count(p: Program) {
    return p.days.reduce((n, d) => n + d.entries.length, 0);
  }
  protected async saveRows(rows: LibraryRow[], clear = false) {
    if (this.busy) return false;
    this.busy = true;
    this.failure.set('');
    try {
      const stamp = clear ? this.draft?.stamp : undefined;
      await writeLibrary(this.db, rows, stamp);
      if (stamp) clearProgramDraft(this.db, stamp);
      this.store.syncNow();
      this.message.set('Guardado en este dispositivo.');
      return true;
    } catch (e) {
      this.failure.set(e instanceof Error ? e.message : 'No se pudo guardar.');
      return false;
    } finally {
      this.busy = false;
    }
  }
  protected async saveAsCopy() {
    const draft = this.draft;
    if (!draft) return;
    const copy = duplicateProgram(draft.program);
    if (
      await this.saveRows(
        [{ id: copy.id, version: 0, value: { kind: 'program', program: copy, archived: false } }],
        true,
      )
    ) {
      this.pendingDraft = null;
      this.draft = null;
    }
  }
  protected async save() {
    const draft = this.draft;
    if (!draft) return;
    const p = orderedProgram(draft.program);
    const rows: LibraryRow[] = [
      { id: p.id, version: draft.version, value: { kind: 'program', program: p, archived: false } },
    ];
    if (!this.quick && draft.activate && this.view.selectedProgram !== p.id)
      rows.push({
        id: this.db.owner,
        version: draft.activeVersion,
        value: { kind: 'active', selected: p.id },
      });
    if (!this.quick && !draft.activate && this.view.selectedProgram === p.id)
      rows.push({
        id: this.db.owner,
        version: draft.activeVersion,
        value: { kind: 'active', selected: null },
      });
    if (await this.saveRows(rows, !this.quick)) {
      if (!this.quick) this.pendingDraft = null;
      this.draft = null;
      if (this.quick) await this.router.navigate(['/entrenamientos'], { queryParams: { vista: 'rutinas' } });
      this.quick = false;
    }
  }
  protected async duplicate(p: Program) {
    const copy = duplicateProgram(p);
    await this.saveRows([
      { id: copy.id, version: 0, value: { kind: 'program', program: copy, archived: false } },
    ]);
  }
  protected async activate(id: string | null) {
    await this.saveRows([
      { id: this.db.owner, version: this.version(this.db.owner), value: { kind: 'active', selected: id } },
    ]);
  }
  protected async archive(p: Program) {
    if (
      await this.saveRows([
        { id: p.id, version: this.version(p.id), value: { kind: 'program', program: p, archived: true } },
      ])
    )
      this.deleting = '';
  }
  protected editCustom(e?: Exercise) {
    this.custom = e ? structuredClone(e) : privateExercise('', '', '', '', 'reps', '', 'variant');
    this.customVersion = this.version(this.custom.id);
    this.personalOpen = true;
  }
  protected async saveCustom(archived = false) {
    const e = this.custom;
    const d = e.catalog_details!;
    const exercise = privateExercise(
      e.name,
      d.muscle_group,
      (d.secondary_muscles ?? []).join(', '),
      d.equipment ?? '',
      d.measure ?? 'reps',
      e.technique,
      e.weight_convention,
      e.id,
    );
    if (
      await this.saveRows([
        { id: e.id, version: this.customVersion, value: { kind: 'exercise', exercise, archived } },
      ])
    ) {
      this.personalOpen = false;
      this.deleting = '';
      if (!archived && this.day) {
        this.selected.set(e.id, exercise);
      }
    }
  }
  protected async resolve(row: LibraryRow, useRemote: boolean) {
    try {
      await rebaseLibrary(this.db, row, useRemote);
      this.store.syncNow();
    } catch (e) {
      this.failure.set(String(e));
    }
  }
}
