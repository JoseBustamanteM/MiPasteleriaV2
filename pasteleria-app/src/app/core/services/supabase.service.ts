import { Injectable, inject } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import {
  Cliente,
  Producto,
  MetodoPago,
  Venta,
  Proveedor,
  MateriaPrima,
  Compra,
  CompraDetalle,
  ActivoFijo,
} from '../../shared/interfaces';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      auth: {
        persistSession: true,
        storageKey: 'pasteleria-auth',
        autoRefreshToken: true,
      },
    });
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  // ── Auth ──
  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
  }

  getSession() {
    return this.supabase.auth.getSession();
  }

  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    return this.supabase.auth.onAuthStateChange(callback);
  }

  // ── Clientes ──
  async getClientes(): Promise<Cliente[]> {
    const { data, error } = await this.supabase
      .from('cliente')
      .select('*')
      .order('nombre_completo');
    if (error) throw error;
    return data as Cliente[];
  }

  async createCliente(cliente: Omit<Cliente, 'id' | 'created_at'>): Promise<Cliente> {
    const { data, error } = await this.supabase
      .from('cliente')
      .insert(cliente)
      .select()
      .single();
    if (error) throw error;
    return data as Cliente;
  }

  async updateCliente(id: string, changes: Partial<Cliente>): Promise<Cliente> {
    const { data, error } = await this.supabase
      .from('cliente')
      .update(changes)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Cliente;
  }

  // ── Productos ──
  async getProductos(): Promise<Producto[]> {
    const { data, error } = await this.supabase
      .from('producto')
      .select('*')
      .eq('estado', true)
      .order('nombre');
    if (error) throw error;
    return data as Producto[];
  }

  async createProducto(producto: Omit<Producto, 'id' | 'created_at'>): Promise<Producto> {
    const { data, error } = await this.supabase
      .from('producto')
      .insert(producto)
      .select()
      .single();
    if (error) throw error;
    return data as Producto;
  }

  async updateProducto(id: string, changes: Partial<Producto>): Promise<Producto> {
    const { data, error } = await this.supabase
      .from('producto')
      .update(changes)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Producto;
  }

  // ── Metodos de Pago ──
  async getMetodosPago(): Promise<MetodoPago[]> {
    const { data, error } = await this.supabase
      .from('metodo_pago')
      .select('*')
      .order('nombre');
    if (error) throw error;
    return data as MetodoPago[];
  }

  async createMetodoPago(metodo: Omit<MetodoPago, 'id' | 'created_at'>): Promise<MetodoPago> {
    const { data, error } = await this.supabase
      .from('metodo_pago')
      .insert(metodo)
      .select()
      .single();
    if (error) throw error;
    return data as MetodoPago;
  }

  // ── Ventas ──
  async getVentas(): Promise<Venta[]> {
    const { data, error } = await this.supabase
      .from('venta')
      .select('*')
      .order('fecha', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data as Venta[];
  }

  async getVentasByDateRange(desde: string, hasta: string): Promise<Venta[]> {
    const { data, error } = await this.supabase
      .from('venta')
      .select('*')
      .gte('fecha', desde)
      .lte('fecha', hasta)
      .order('fecha', { ascending: false });
    if (error) throw error;
    return data as Venta[];
  }

  async createVenta(venta: Omit<Venta, 'id' | 'created_at'>): Promise<Venta> {
    const { data, error } = await this.supabase
      .from('venta')
      .insert(venta)
      .select()
      .single();
    if (error) throw error;
    return data as Venta;
  }

  async updateVenta(id: string, changes: Partial<Venta>): Promise<Venta> {
    const { data, error } = await this.supabase
      .from('venta')
      .update(changes)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Venta;
  }

  async saldarTodasDeudas(clienteId: string): Promise<void> {
    const ventas = await this.getVentasCliente(clienteId);
    const pendientes = ventas.filter((v) => v.estado !== 'Pagado');

    for (const venta of pendientes) {
      await this.supabase
        .from('venta')
        .update({ valor_pagado: venta.precio_total, estado: 'Pagado' as const })
        .eq('id', venta.id);
    }
  }

  async getVentasCliente(clienteId: string): Promise<Venta[]> {
    const { data, error } = await this.supabase
      .from('venta')
      .select('*')
      .eq('cliente_id', clienteId)
      .order('fecha', { ascending: false });
    if (error) throw error;
    return data as Venta[];
  }

  // ── Proveedores ──
  async getProveedores(): Promise<Proveedor[]> {
    const { data, error } = await this.supabase
      .from('proveedor')
      .select('*')
      .eq('activo', true)
      .order('nombre');
    if (error) throw error;
    return data as Proveedor[];
  }

  async createProveedor(proveedor: Omit<Proveedor, 'id' | 'created_at'>): Promise<Proveedor> {
    const { data, error } = await this.supabase
      .from('proveedor')
      .insert(proveedor)
      .select()
      .single();
    if (error) throw error;
    return data as Proveedor;
  }

  async desactivarProveedor(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('proveedor')
      .update({ activo: false })
      .eq('id', id);
    if (error) throw error;
  }

  // ── Materia Prima ──
  async getMateriasPrimas(): Promise<MateriaPrima[]> {
    const { data, error } = await this.supabase
      .from('materia_prima')
      .select('*')
      .order('nombre');
    if (error) throw error;
    return data as MateriaPrima[];
  }

  async createMateriaPrima(materia: Omit<MateriaPrima, 'id' | 'created_at'>): Promise<MateriaPrima> {
    const { data, error } = await this.supabase
      .from('materia_prima')
      .insert(materia)
      .select()
      .single();
    if (error) throw error;
    return data as MateriaPrima;
  }

  // ── Compras ──
  async getCompras(): Promise<Compra[]> {
    const { data, error } = await this.supabase
      .from('compra')
      .select('*')
      .order('fecha', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data as Compra[];
  }

  async createCompra(compra: Omit<Compra, 'id' | 'created_at'>): Promise<Compra> {
    const { data, error } = await this.supabase
      .from('compra')
      .insert(compra)
      .select()
      .single();
    if (error) throw error;
    return data as Compra;
  }

  async createCompraDetalle(detalle: Omit<CompraDetalle, 'id' | 'created_at'>): Promise<CompraDetalle> {
    const { data, error } = await this.supabase
      .from('compra_detalle')
      .insert(detalle)
      .select()
      .single();
    if (error) throw error;
    return data as CompraDetalle;
  }

  // ── Activos Fijos ──
  async getActivosFijos(): Promise<ActivoFijo[]> {
    const { data, error } = await this.supabase
      .from('activo_fijo')
      .select('*')
      .order('fecha_adquisicion', { ascending: false });
    if (error) throw error;
    return data as ActivoFijo[];
  }

  async createActivoFijo(activo: Omit<ActivoFijo, 'id' | 'created_at'>): Promise<ActivoFijo> {
    const { data, error } = await this.supabase
      .from('activo_fijo')
      .insert(activo)
      .select()
      .single();
    if (error) throw error;
    return data as ActivoFijo;
  }
}
