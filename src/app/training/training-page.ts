import {
  Component,
  computed,
  inject,
  input,
  OnInit, DestroyRef, ElementRef, viewChild,
  signal,
} from "@angular/core";
import { Action } from '../ui/atelier/primitives';
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ProgressChart } from "../progress/progress-chart";
import { localDay } from "../workouts/month-plan";
import {
  areas,
  bmi,
  type TrainingData,
} from "./training-data";
import { displayDate, num, TrainingIndex } from "./training-index";
type Score = "fatigue" | "recovery";
@Component({
  selector: "app-training-page",
  imports: [FormsModule, RouterLink, ProgressChart,Action],
  templateUrl: "./training-page.html",
  styleUrl: "./training.scss",
})
export class TrainingPage implements OnInit {
  readonly page = input.required<string>();
  readonly index = inject(TrainingIndex);
  private destroyed=inject(DestroyRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly areas = areas;
  readonly bmi = bmi;
  readonly dateLabel = displayDate;
  readonly num = num;
  readonly busy = signal(false);
  readonly error = signal("");
  readonly confirm = signal(false);
  readonly id =
    this.route.snapshot.queryParamMap.get("registro") ?? crypto.randomUUID();
  version = 0;
  readonly row = computed(() =>
    this.index.rows().find((r) => r.id === this.id),
  );
  date = this.route.snapshot.queryParamMap.get("fecha") ?? localDay(new Date());
  notes = "";
  zones: string[] = [];
  fatigue: number | null = null;
  recovery: number | null = null;
  weight: number | null = null;
  height: number | null = null;
  fat: number | null = null;
  unit: "kg" | "lb" = "kg";
  readonly scores:Score[] = ['fatigue','recovery'];
  readonly sheet = viewChild.required<ElementRef<HTMLDialogElement>>('sheet');
  readonly body = computed(()=>this.page()!=='recuperacion');
  readonly chart = signal(0);
  readonly editId = this.route.snapshot.queryParamMap.get("registro");
  readonly editing = this.route.snapshot.queryParamMap.has("editar") || !!this.editId;
  open(id?:string){
    void this.router.navigate([], {relativeTo:this.route,queryParamsHandling:'merge',queryParams:{
      modulo:this.body()?'medicion':'recuperacion', registro:id??null, editar:1
    }});
  }
  close(){
    if(this.busy())return;
    this.sheet().nativeElement.close();
    void this.router.navigate([], {relativeTo:this.route,replaceUrl:true,queryParamsHandling:'merge',
      queryParams:{modulo:this.body()?'cuerpo':'recuperacion',registro:null,editar:null}});
  }
  private weightKg(){
    const original=this.row()?.data;
    if(original?.kind==='body' && this.unit===this.index.unit() && this.weight===this.index.displayWeight(original.kg))return original.kg;
    return Number(this.weight)/(this.unit==='lb'?2.20462262185:1);
  }
  change(){
    queueMicrotask(()=>this.persistDraft());
  }
  readonly scoreNames = {
      fatigue: "Fatiga percibida",
    recovery: "Recuperación percibida",
  };
  readonly charts = computed(() => {
    const rows = this.index.bodies().slice().reverse();
    return ["Peso", "IMC", "Grasa corporal"].map((title, i) => {
      const seen = new Map<string,number>();
      const points = rows.flatMap((r) => {
        const d = r.data;
        const value = [this.index.displayWeight(d.kg), bmi(d.kg, d.cm), d.fat][
          i
        ];
        const count=(seen.get(d.date)??0)+1;
        seen.set(d.date,count);
        return value === null ? [] : [{ date: d.date+(count>1?' · registro '+count:''), value }];
      });
      return {
        title,
        unit: [this.index.unit(), "kg/m²", "%"][i],
        labels: points.map((p) => p.date),
        values: points.map((p) => p.value),
      };
    });
  });
  private readonly account = this.index.store.accountForTraining();

  private readonly draftFields = [
    "date",
    "notes",
    "zones",
    "fatigue",
    "recovery",
    "weight",
    "height",
    "fat",
    "unit",
  ] as const;
  readonly ready = signal(false);
  readonly editable = computed(
    () =>
      !this.editId ||
      this.row()?.data.kind ===
        (
          {

            medicion: "body",
            recuperacion: "recovery",
          } as Record<string, string>
        )[this.page()],
  );
  private get draftKey() {
    return (
      "training-draft:" +
      this.page() +
      ":" +
      (this.editId ?? this.route.snapshot.queryParamMap.get("fecha") ?? "new")
    );
  }
  async ngOnInit() {
    try {
      this.initialize(this.editId ? await this.account?.training.get(this.editId) : undefined);
      const draft = (await this.account?.meta.get(this.draftKey))?.draft;
      if (draft && draft["version"] === this.version)
        for (const key of this.draftFields) {
          if (key in draft) Object.assign(this, { [key]: draft[key] });
        }
    } catch {
      this.error.set("No se pudo recuperar el borrador local.");
    }
    this.ready.set(true);
    if(this.destroyed.destroyed)return;
    if(this.editing||this.page()==='medicion'){
      if(this.editable() && this.account===this.index.store.accountForTraining()) this.sheet().nativeElement.showModal();
      else this.error.set("Registro no disponible.");
    }
  }
  readonly draftState=signal("");
  private draftRevision=0;
  persistDraft() {
    if (
      !this.ready() ||
      this.busy() ||
      !this.account ||
      this.index.store.accountForTraining() !== this.account
    )
      return;
    const draft = {
      ...Object.fromEntries(this.draftFields.map((k) => [k, this[k]])),
      version: this.version,
    };
    const revision=++this.draftRevision;this.draftState.set("Guardando borrador…");
    void this.account.meta
      .put({ key: this.draftKey, draft })
      .then(()=>{if(revision===this.draftRevision)this.draftState.set("Borrador guardado en este dispositivo.");})
      .catch(() =>
        this.error.set("No se pudo guardar el borrador en este dispositivo."),
      );
  }
  private initialize(record?:import("./training-data").TrainingRow) {
    this.unit = this.index.unit();
    if (!record) return;
    this.version = record.version;
    const d = record.data;
    if (d.kind === "module" || d.kind === "climb" || record.deleted) return;
    this.date = d.date;
    if (d.kind === "body") {
      this.weight = this.index.displayWeight(d.kg);
      this.height = d.cm;
      this.fat = d.fat;
      return;
    }
    this.notes = d.notes;
    this.zones = [...d.zones];
    this.fatigue = d.fatigue;
    if (d.kind === "recovery") this.recovery = d.recovery;
  }
  beginDelete(){if(this.row()&&this.editable())this.confirm.set(true);}
  zone(z: string) {
    this.zones = this.zones.includes(z)
      ? this.zones.filter((i) => i !== z)
      : [...this.zones, z];
  }
  async save(deleted = false) {
    if (
      this.busy() ||
      !this.account ||
      this.account !== this.index.store.accountForTraining() ||
      !this.editable() || (deleted && (!this.confirm() || !this.row()))
    )
      return;
    this.error.set("");
    const p = this.page();
    const shared = {
      date: this.date,
      notes: this.notes,
      zones: this.zones,
      fatigue: this.fatigue,
    };
    const data: TrainingData = deleted
      ? this.row()!.data
      : p === "medicion"
        ? {
            kind: "body",
            date: this.date,
            kg: this.weightKg(),
            cm: Number(this.height),
            fat: this.fat,
          }
        : { kind: "recovery", ...shared, recovery: this.recovery };
    this.busy.set(true);
    try {
      await this.index.store.writeTraining(
        data,
        this.id,
        this.version,
        deleted,
        this.draftKey,
      );
      this.busy.set(false);
      this.close();
    } catch (e) {
      this.error.set(
        e instanceof Error
          ? e.message
          : "No se pudo guardar. Tus datos siguen en el formulario.",
      );
    } finally {
      this.busy.set(false);
    }
  }
}
