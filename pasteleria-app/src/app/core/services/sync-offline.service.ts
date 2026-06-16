import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Venta, VentaCreate } from '../../shared/interfaces';

interface OfflineRecord {
  id: string;
  tipo: 'venta';
  payload: unknown;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class SyncOfflineService {
  private readonly supabase = inject(SupabaseService);
  private readonly STORAGE_KEY = 'offline-pasteleria';

  guardarOffline(venta: VentaCreate & { id: string }): void {
    const records = this.obtenerRegistros();
    records.push({
      id: venta.id,
      tipo: 'venta',
      payload: venta,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
  }

  async sincronizar(): Promise<{ exitos: number; errores: number }> {
    const records = this.obtenerRegistros();
    if (records.length === 0) return { exitos: 0, errores: 0 };

    let exitos = 0;
    let errores = 0;

    for (const record of records) {
      try {
        if (record.tipo === 'venta') {
          await this.supabase.createVenta(record.payload as VentaCreate);
        }
        exitos++;
      } catch {
        errores++;
      }
    }

    localStorage.removeItem(this.STORAGE_KEY);
    return { exitos, errores };
  }

  tienePendientes(): boolean {
    return this.obtenerRegistros().length > 0;
  }

  private obtenerRegistros(): OfflineRecord[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as OfflineRecord[];
    } catch {
      return [];
    }
  }
}
