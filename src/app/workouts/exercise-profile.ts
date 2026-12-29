import { Component, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { expandOutline, warningOutline, arrowUpOutline } from 'ionicons/icons';
import { ProgressStore } from '../progress/progress-store';
import { RoutedSheets } from '../ui/atelier/routed-sheets';
import type { PlannedExercise } from './account-database';
import { profileHistory, workLabel } from './exercise-profile-data';

export type ProfileEntry = Pick<PlannedExercise,'exercise'|'exercise_id'|'targetGrams'|'notes'|'dropCount'>;

@Component({
  selector:'app-exercise-profile',
  imports:[IonIcon,RouterLink,NgTemplateOutlet],
  templateUrl:'./exercise-profile.html',
  styleUrl:'./exercise-profile.scss',
})
export class ExerciseProfile {
  readonly entry=input.required<ProfileEntry>();
  readonly fallback=input<string>();
  protected readonly layers=inject(RoutedSheets);
  protected readonly progress=inject(ProgressStore);
  protected readonly icons={expandOutline,warningOutline,arrowUpOutline};
  protected readonly workLabel=workLabel;
  protected readonly exercise=computed(()=>this.entry().exercise);
  protected readonly sessions=computed(()=>profileHistory(this.progress.data()?.samples??[],this.entry().exercise_id));
  protected readonly fullHistory=signal(false);
  protected showHistory(dialog:HTMLDialogElement,event:Event) {
    this.fullHistory.set(true);
    void this.layers.open(dialog,event);
  }
  protected readonly zoom=signal(false);
  protected readonly failed=signal(0);
  protected readonly image=computed(()=>{
    if(this.exercise().catalog_details?.personal||this.failed()>1) return null;
    return this.failed()?this.fallback():'exercise-media/'+this.entry().exercise_id+'/movimiento.webp';
  });
  protected readonly heading=computed(()=>{
    const x=this.exercise(),details=x.catalog_details;
    const press=x.source_page===6&&x.source_position===1&&x.name.endsWith(' (máquina o barra)');
    const name=press?x.name.split(' (')[0]:x.name;
    const gear=press?'Máquina / barra':details?.equipment?.trim();
    const label=[details?.muscle_group,gear&&!name.toLowerCase().includes(gear.toLowerCase())?gear:''].filter(Boolean).join(' · ');
    return {label,name};
  });
}