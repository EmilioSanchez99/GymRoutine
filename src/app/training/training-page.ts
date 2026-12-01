import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ProgressChart } from "../progress/progress-chart";
import { localDay } from "../workouts/month-plan";
import {
  areas,
  bmi,
  intensities,
  modalities,
  type TrainingData,
} from "./training-data";
import { displayDate, num, TrainingIndex } from "./training-index";
type Score = "fatigue" | "recovery" | "rpe";
@Component({
  selector: "app-training-page",
  imports: [FormsModule, RouterLink, ProgressChart],
  templateUrl: "./training-page.html",
  styleUrl: "./training.scss",
})
export class TrainingPage implements OnInit {
  readonly page = input.required<string>();
  readonly index = inject(TrainingIndex);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly modes = modalities;
  readonly levels = intensities;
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
  time = "";
  notes = "";
  zones: string[] = [];
  mode: (typeof modalities)[number] = "Búlder";
  intensity: (typeof intensities)[number] = "Moderada";
  minutes: number | null = null;
  rpe: number | null = null;
  fatigue: number | null = null;
  recovery: number | null = null;
  weight: number | null = null;
  height: number | null = null;
  fat: number | null = null;
  unit: "kg" | "lb" = "kg";
  readonly scores = computed<Score[]>(() =>
    this.page() === "recuperacion"
      ? ["fatigue", "recovery"]
      : ["rpe", "fatigue"],
  );
  readonly scoreNames = {
    rpe: "RPE de sesión",
    fatigue: "Fatiga percibida",
    recovery: "Recuperación percibida",
  };
  readonly charts = computed(() => {
    const rows = this.index.bodies().slice().reverse();
    return ["Peso", "IMC", "Grasa corporal"].map((title, i) => {
      const points = rows.flatMap((r) => {
        const d = r.data;
        const value = [this.index.displayWeight(d.kg), bmi(d.kg, d.cm), d.fat][
          i
        ];
        return value === null ? [] : [{ date: d.date, value }];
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
  private readonly recordId = this.route.snapshot.queryParamMap.get("registro");
  private readonly draftFields = [
    "date",
    "time",
    "notes",
    "zones",
    "mode",
    "intensity",
    "minutes",
    "rpe",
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
      !this.recordId ||
      this.row()?.data.kind ===
        (
          {
            registro: "climb",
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
      (this.recordId ?? this.route.snapshot.queryParamMap.get("fecha") ?? "new")
    );
  }
  async ngOnInit() {
    try {
      this.initialize(this.recordId ? await this.account?.training.get(this.recordId) : undefined);
      const draft = (await this.account?.meta.get(this.draftKey))?.draft;
      if (draft && draft["version"] === this.version)
        for (const key of this.draftFields) {
          if (key in draft) Object.assign(this, { [key]: draft[key] });
        }
    } catch {
      this.error.set("No se pudo recuperar el borrador local.");
    }
    this.ready.set(true);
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
    if (d.kind === "module") return;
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
    else {
      this.mode = d.mode;
      this.intensity = d.intensity;
      this.rpe = d.rpe;
      this.minutes = d.minutes;
      this.time = d.time;
    }
  }
  beginDelete(){const row=this.row();if(row){this.version=row.version;this.confirm.set(true);}}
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
      (!deleted && !this.editable())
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
            kg: Number(this.weight) / (this.unit === "lb" ? 2.20462262185 : 1),
            cm: Number(this.height),
            fat: this.fat,
          }
        : p === "recuperacion"
          ? { kind: "recovery", ...shared, recovery: this.recovery }
          : {
              kind: "climb",
              ...shared,
              time: this.time,
              mode: this.mode,
              intensity: this.intensity,
              minutes: Number(this.minutes),
              rpe: this.rpe,
            };
    this.busy.set(true);
    try {
      await this.index.store.writeTraining(
        data,
        this.id,
        this.version,
        deleted,
        this.draftKey,
      );
      await this.router.navigate(
        [data.kind === "climb" ? "/entrenamientos" : "/perfil"],
        {
          queryParams:
            data.kind === "climb"
              ? {
                  modulo: deleted ? "escalada" : "detalle",
                  registro: deleted ? null : this.id,
                }
              : data.kind === "body"
                ? { modulo: "cuerpo" }
                : {},
        },
      );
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
  climbMode(){const d=this.row()?.data;return d?.kind==='climb'?d.mode:'';}
  readonly subtitles:Record<string,string>={registro:'Registra duración, intensidad y sensaciones.',recuperacion:'Tu percepción importa más que una puntuación.',cuerpo:'Registra tus mediciones a tu ritmo.',detalle:'Detalle de escalada'};
  readonly titles: Record<string, string> = {
    escalada: "Historial de escalada",
    detalle: "Sesión de escalada",
    registro: "Registrar escalada",
    recuperacion: "Recuperación",
    cuerpo: "Composición corporal",
    medicion: "Añadir medición",
  };
}
