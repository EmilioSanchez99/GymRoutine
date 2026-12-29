import { number, formatLabel } from './format';
import { Component, ElementRef, effect, input, viewChild } from '@angular/core';
import type Chart from 'chart.js/auto';
@Component({
  selector: 'app-progress-chart',
  template: `<figure>
    <figcaption>{{title()}}{{title().toLowerCase()===unit()?'':' · '+unit()}}</figcaption>
    @if(values().length){
      <div class="plot"><canvas #plot role="img" [attr.aria-label]="title()+' en '+unit()"></canvas></div>
      <details><summary>Consultar datos del gráfico</summary>
        <table><caption>{{title()}}</caption><thead><tr><th>Fecha o grupo</th><th>Valor ({{unit()}})</th></tr></thead>
          <tbody>@for(label of labels();track $index){<tr><th scope="row">{{formatLabel(label)}}</th><td>{{number(values()[$index])}}</td></tr>}</tbody>
        </table>
      </details>
    }@else{<p>Sin datos para esta selección.</p>}
  </figure>`,
  styles: `
    :host,figure{display:block;min-width:0;margin:0;padding:0;background:none;color:inherit}
    figcaption,summary{font-size:.84rem;font-weight:650}
    figcaption{margin-top:8px;color:var(--at-muted)}
    summary{padding:14px 0;cursor:pointer}
    .plot{position:relative;height:160px;margin-top:8px}
    table{width:100%;border-collapse:collapse;overflow-wrap:anywhere;table-layout:fixed}
    th,td{font-size:.88rem;text-align:left;border-bottom:var(--rule);padding:10px 0}
    td,th:nth-child(2){text-align:right;width:36%}
    p{color:var(--at-muted);padding:32px 0;text-align:center}
  `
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
      let alive = true;
      const draw = async () => {
        const {default: Chart} = await import('chart.js/auto');
        if(!alive) return;
        chart?.destroy();
        const css = getComputedStyle(el),
          color = css.getPropertyValue('--at-accent').trim(),
          text = css.getPropertyValue('--at-muted').trim();
        chart = new Chart(el, {
          type,
          data: {
            labels: labels.map(formatLabel),
            datasets: [
              {
                label: unit,
                data: values,
                tension: 0, fill: type === 'line', borderWidth: 2, pointRadius: 3, pointBackgroundColor:color,
                borderColor: color,
                backgroundColor:
                  type === 'bar'
                    ? values.map((_, i) => (i === values.length - 1 ? color : color + '88'))
                    : color+'25',
                borderRadius: 0,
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
                grid: { color: css.getPropertyValue('--at-line').trim() },
                beginAtZero: zeroBaseline,
                ticks: { color: text,  maxTicksLimit: 4 },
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
        alive = false;
        chart?.destroy();
      });
    });
  }
}
