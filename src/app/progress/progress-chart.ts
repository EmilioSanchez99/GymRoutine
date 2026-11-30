import { number, formatLabel } from './format';
import { Component, ElementRef, effect, input, viewChild } from '@angular/core';
import Chart from 'chart.js/auto';
@Component({
  selector: 'app-progress-chart',
  template: ` <figure class="panel" [class.compact]="values().length === 1">
    <figcaption>{{ title() }}</figcaption>
    @if (values().length) {
      <div class="plot" [style.height]="values().length === 1 ? '4rem' : null">
        <canvas #plot role="img" [attr.aria-label]="title()"></canvas>
      </div>
      <details>
        <summary>Ver datos · {{ unit() }}</summary>
        <dl>
          @for (label of labels(); track $index) {
            <dt>{{ formatLabel(label) }}</dt>
            <dd>{{ number(values()[$index]) }} {{ unit() }}</dd>
          }
        </dl>
      </details>
    } @else {
      <p>Todavía no hay registros para este periodo.</p>
    }
  </figure>`,
  styles: `
    summary {
      list-style: none;
      cursor: pointer;
      color: var(--muted);
    }
    summary::after {
      content: ' ⌄';
    }
    summary::-webkit-details-marker {
      display: none;
    }
    dt {
      overflow-wrap: anywhere;
    }
    figure {
      margin: 0;
    }
    :host-context(.activity) figure {
      padding: 4px;
      border: 0;
      background: transparent;
    }
    .compact .plot {
      margin-block: 4px;
    }
    dl {
      gap: 8px;
    }
    figcaption {
      font-weight: 700;
    }
    .plot {
      height: 10rem;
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
  protected number = number;
  protected formatLabel = formatLabel;
  readonly title = input.required<string>();
  readonly unit = input.required<string>();
  readonly labels = input.required<string[]>();
  readonly values = input.required<number[]>();
  readonly zeroBaseline=input(true);
  readonly type = input<'line' | 'bar'>('bar');
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('plot');
  constructor() {
    effect((clean) => {
      const el = this.canvas()?.nativeElement,
        labels = this.labels(),
        values = this.values(),
        type = this.type(),
        zeroBaseline=this.zeroBaseline(),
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
            labels: labels.map(formatLabel),
            datasets: [
              {
                label: unit,
                data: values,
                cubicInterpolationMode: 'monotone',
                borderColor: color,
                backgroundColor:
                  type === 'bar'
                    ? values.map((_, i) => (i === values.length - 1 ? color : color + '88'))
                    : color,
                borderRadius: 6,
                maxBarThickness: 36,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c) => number(Number(c.raw)) + ' ' + unit } },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: text,
                  maxRotation: 0,
                  maxTicksLimit: 4,
                  callback: (_, i) => {
                    const s = formatLabel(labels[i] ?? '');
                    return s.length > 19 ? String(i + 1) : s;
                  },
                },
              },
              y: {
                grid: { color: css.getPropertyValue('--border').trim() },
                beginAtZero: zeroBaseline,
                ticks: { color: text, precision: 0, maxTicksLimit: 4 },
              },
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
