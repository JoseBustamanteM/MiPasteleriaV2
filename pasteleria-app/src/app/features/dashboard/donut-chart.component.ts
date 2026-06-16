import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="relative flex items-center justify-center">
      <svg viewBox="0 0 120 120" class="w-40 h-40 -rotate-90">
        @for (arc of arcs; track arc.color) {
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            [attr.stroke]="arc.color"
            stroke-width="20"
            [attr.stroke-dasharray]="arc.dashArray"
            [attr.stroke-dashoffset]="arc.dashOffset"
            style="transition: stroke-dashoffset 0.5s ease"
          />
        }
      </svg>
      <div class="absolute text-center">
        <span class="text-2xl font-bold" style="color: var(--color-texto)">{{ total }}</span>
        <p class="text-xs" style="color: #666">ventas</p>
      </div>
    </div>

    <div class="flex flex-col gap-2 mt-4">
      @for (item of items; track item.label) {
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full" [style.backgroundColor]="item.color"></span>
            <span style="color: var(--color-texto)">{{ item.label }}</span>
          </div>
          <span class="font-bold" style="color: var(--color-texto)">{{ item.value }}</span>
        </div>
      }
    </div>
  `,
})
export class DonutChartComponent {
  @Input() set datos(value: { label: string; value: number; color: string }[]) {
    this.items = value;
    this.total = value.reduce((sum, d) => sum + d.value, 0);
    this.generarArcos();
  }

  items: { label: string; value: number; color: string }[] = [];
  total = 0;
  arcs: { color: string; dashArray: string; dashOffset: string }[] = [];

  private readonly CIRCUMFERENCE = 2 * Math.PI * 45;

  private generarArcos(): void {
    if (this.total === 0) {
      this.arcs = [{ color: '#e0e0e0', dashArray: `${this.CIRCUMFERENCE}`, dashOffset: '0' }];
      return;
    }

    let offset = 0;
    this.arcs = this.items.map((item) => {
      const fraccion = item.value / this.total;
      const length = this.CIRCUMFERENCE * fraccion;
      const arc = {
        color: item.color,
        dashArray: `${length} ${this.CIRCUMFERENCE - length}`,
        dashOffset: String(-offset),
      };
      offset += length;
      return arc;
    });
  }
}
