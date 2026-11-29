import { Component, ElementRef, effect, input, viewChild } from '@angular/core';
import Chart from 'chart.js/auto';
@Component({
  selector: 'app-progress-chart',
  template: ` <figure class="panel">
    <figcaption>{{ title() }}</figcaption>
    @if (values().length) {
      <div class="plot"><canvas #plot role="img" [attr.aria-label]="title()"></canvas></div>
      <details>
        <summary>Consultar datos · {{ unit() }}</summary>
        <dl>
          @for (label of labels(); track $index) {
            <dt>{{ label }}</dt>
            <dd>{{ values()[$index] }} {{ unit() }}</dd>
          }
        </dl>
      </details>
    } @else {
      <p>Todavía no hay registros para este periodo.</p>
    }
  </figure>`,
  styles: `
    figure {
      margin: 0;
    }
    figcaption {
      font-weight: 700;
    }
    .plot {
      height: 14rem;
      position: relative;
      margin-block: 1rem;
    }
    dl {
      display: grid;
      grid-template-columns: 1fr auto;
    }
    dd {
      text-align: end;
    }
  `,
})
export class ProgressChart {
  readonly title = input.required<string>();
  readonly unit = input.required<string>();
  readonly labels = input.required<string[]>();
  readonly values = input.required<number[]>();
  readonly type = input<'line' | 'bar'>('bar');
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('plot');
  constructor() {
    effect((clean) => {
      const el = this.canvas()?.nativeElement,
        labels = this.labels(),
        values = this.values(),
        type = this.type(),
        unit = this.unit();
      if (!el) return;
      let chart: Chart<'line' | 'bar'>;
      const draw = () => {
        chart?.destroy();
        const css = getComputedStyle(document.documentElement),
          color = css.getPropertyValue('--ion-color-primary').trim(),
          text = css.getPropertyValue('--ion-text-color').trim();
        chart = new Chart(el, {
          type,
          data: {
            labels,
            datasets: [{ label: unit, data: values, borderColor: color, backgroundColor: color }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: text, maxTicksLimit: 5 } },
              y: { beginAtZero: true, ticks: { color: text } },
            },
          },
        });
      };
      draw();
      const observer = new MutationObserver(draw);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      const media = matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', draw);
      clean(() => {
        observer.disconnect();
        media.removeEventListener('change', draw);
        chart.destroy();
      });
    });
  }
}
