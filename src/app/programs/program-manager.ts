import { QuickShare } from './quick-share';
import { matchesExercise } from './catalog-search';
import {
  Component,
  inject,
  input,
  signal,
  OnInit,
  ElementRef,
  viewChild,
  TemplateRef,
  afterNextRender,
  Injector,
} from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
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
  imports: [IonIcon, NgTemplateOutlet, FormsModule, RouterLink, ProgramTargetEditor, QuickShare],
  templateUrl: './program-manager.html',
  styleUrl: './program-manager.scss',
})
export class ProgramManager implements OnInit {
  readonly exerciseCard =
    input.required<
      TemplateRef<{ $implicit: { exercise: Exercise; exercise_id: string }; preview: boolean }>
    >();
  private readonly injector = inject(Injector);
  private pickerOffset = 0;
  readonly addExercise = input<string | null>(null);
  protected readonly store = inject(RoutineStore);
  protected readonly sharingId = signal('');
  protected shareConflict(p: Program) {
    const ids = new Set([p.id, ...p.days.flatMap(d => d.entries.map(e => e.exercise_id))]);
    return this.view.libraryConflicts.some(record => ids.has(record.id));
  }
  protected readonly opened = inject(ActivatedRoute).snapshot.queryParamMap.get('rutina');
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
  protected readonly labels = ['Rutina', 'Entrenamientos', 'Ejercicios', 'Semana', 'Resumen'];
  protected readonly letters = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  protected readonly goals = ['Hipertrofia', 'Fuerza', 'Resistencia', 'General'];
  protected customGoal = false;
  protected readonly expanded = signal('');
  protected readonly editingDay = signal(0);
  protected readonly modal = signal<'picker' | 'detail' | 'day' | 'entry' | 'personal' | null>(null);
  protected readonly entry = signal<Target | null>(null);
  protected readonly detail = signal<Exercise | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private returnToPicker = false;
  protected replacing: Target | null = null;
  protected show(kind: NonNullable<ReturnType<typeof this.modal>>) {
    const previous = this.modal();
    if (previous === kind) return;
    if (previous === 'picker') this.pickerOffset = this.dialog().nativeElement.scrollTop;
    this.modal.set(kind);
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
    afterNextRender(
      () => {
        dialog.querySelector<HTMLElement>('#modal-heading')?.focus({ preventScroll: true });
        dialog.scrollTop = kind === 'picker' ? this.pickerOffset : 0;
      },
      { injector: this.injector },
    );
  }
  protected dismiss() {
    if (this.modal() === 'detail' || (this.modal() === 'personal' && this.returnToPicker))
      this.show('picker');
    else this.close();
  }
  protected close() {
    this.dialog().nativeElement.close();
    this.modal.set(null);
    this.deleting = '';
  }
  protected selectDay(index: number) {
    this.draft!.index = index;
    this.persist();
  }
  protected configure(d: ProgramDay, index: number) {
    this.selectDay(index);
    this.expanded.set(this.expanded() === d.id ? '' : d.id);
  }
  protected editDay(index: number) {
    this.selectDay(index);
    this.show('day');
  }
  protected openPicker(replacing: Target | null = null) {
    this.pickerOffset = 0;
    this.replacing = replacing;
    this.search = this.muscle = this.equipment = '';
    this.show('picker');
  }
  protected choose(x: Exercise) {
    if (!this.day) return;
    if (this.replacing) {
      Object.assign(this.replacing, newTarget(this.day, x));
      this.persist();
      this.entry.set(this.replacing);
      this.replacing = null;
      this.show('entry');
    } else if (!this.hasExercise(x.id)) {
      this.day.entries.push(newTarget(this.day, x));
      this.persist();
      this.show('picker');
    }
  }
  protected hasExercise(id: string) {
    return this.day?.entries.some((e) => e.exercise_id === id) ?? false;
  }
  protected exercise(id: string) {
    return this.exercises.find((x) => x.id === id);
  }
  protected sets(entries: Target[]) {
    const min = entries.reduce((n, e) => n + (e.min_sets || 0), 0);
    const max = entries.reduce((n, e) => n + (e.max_sets || 0), 0);
    return min === max ? String(min) : min + '–' + max;
  }
  protected get totalSets() {
    return this.sets(this.program.days.flatMap(d => d.entries));
  }
  protected preview(d: ProgramDay) {
    return d.entries.slice(0,2).map(e => this.name(e.exercise_id)).join(' · ');
  }
  protected get gymSlots() {
    return this.program.week.filter((s) => s.activity === 'gym');
  }
  protected get activeDays() {
    return new Set(this.gymSlots.map((s) => s.weekday)).size;
  }
  protected assigned(i: number) {
    return this.gymSlots.some((s) => s.weekday === i);
  }
  protected initials(d: ProgramDay) {
    return this.letters.filter((_, i) => this.scheduled(d.id, i + 1)).join(' · ') || '—';
  }
  protected muscles(d: ProgramDay) {
    return [
      ...new Set(
        d.entries.map((e) => this.exercise(e.exercise_id)?.catalog_details?.muscle_group).filter(Boolean),
      ),
    ].join(' · ');
  }
  protected stepBack() {
    if (this.draft!.step > 1) this.step(this.draft!.step - 1);
    else this.draft = null;
  }
  protected goWeek(day: number) {
    this.step(4);
    this.editingDay.set(day);
  }
  protected editContents(d: ProgramDay, i: number) {
    this.step(3);
    this.selectDay(i);
    this.expanded.set(d.id);
  }
  protected deleting = '';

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
  protected get editingExisting() {
    return this.view.programs.some((p) => p.id === this.program.id);
  }
  protected get activeName() {
    return this.view.programs.find((p) => p.id === this.view.selectedProgram)?.name;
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
    this.customGoal = false;
    this.expanded.set('');
    this.editingDay.set(0);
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
    this.dialog().nativeElement.closest('main')?.scrollTo({ top: 0 });
    this.expanded.set('');
    this.editingDay.set(0);
    void this.persist();
  }
  protected addDay() {
    const day = newDay(this.db.owner, this.program);
    if (!this.program.days.length && this.addExercise()) {
      const e = this.exercises.find((x) => x.id === this.addExercise());
      if (e) day.entries.push(newTarget(day, e));
    }
    this.program.days.push(day);
    this.editDay(this.program.days.length - 1);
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
    this.returnToPicker = this.modal() === 'picker';
    this.show('personal');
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
      this.deleting = '';
      if (this.returnToPicker && !archived) {
        this.choose(exercise);
      } else this.close();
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
