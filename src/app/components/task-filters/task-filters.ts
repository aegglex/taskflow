/**
 * COMPONENTE: TaskFilters
 *
 * ¿Qué hace este componente?
 * - Muestra ESTADÍSTICAS de las tareas (total, completadas, pendientes)
 * - Muestra BOTONES para filtrar las tareas (todas, completadas, pendientes)
 * - Emite eventos cuando el usuario cambia el filtro
 *
 * Conceptos:
 * - Uso de computed signals del servicio
 * - signal() para estado local (filtro activo)
 * - output() para emitir eventos
 */

import { Component, ChangeDetectionStrategy, inject, signal, output } from '@angular/core';
import { ServicioTareas } from '../../services/task.services';

/**
 * Tipo para los filtros disponibles
 * - 'all': Todas las tareas
 * - 'completed': Solo completadas
 * - 'pending': Solo pendientes
 */
export type FiltroTarea = 'all' | 'completed' | 'pending';

@Component({
  selector: 'app-task-filters',
  imports: [],
  templateUrl: './task-filters.html',
  styleUrl: './task-filters.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskFilters {

  // ============ INYECCIÓN DE DEPENDENCIAS ============

  /**
   * Inyectamos el servicio para acceder a las estadísticas
   * - totalTareas (computed signal)
   * - tareasCompletadas (computed signal)
   * - tareasPendientes (computed signal)
   */
  private servicioTareas = inject(ServicioTareas);

  // ============ PROPIEDADES PÚBLICAS (del servicio) ============

  /**
   * Exponer las estadísticas del servicio
   * - Son computed signals que se calculan automáticamente
   * - Cuando las tareas cambian, estos valores se recalculan solos
   */
  totalTareas = this.servicioTareas.totalTareas;
  tareasCompletadas = this.servicioTareas.tareasCompletadas;
  tareasPendientes = this.servicioTareas.tareasPendientes;

  // ============ ESTADO LOCAL ============

  /**
   * filtroActivo - Signal que guarda el filtro seleccionado actualmente
   *
   * ¿Qué es un signal?
   * - Contenedor reactivo para un valor
   * - Cuando el valor cambia, Angular actualiza la vista automáticamente
   *
   * ¿Por qué usar signal en lugar de una variable normal?
   * - Reactividad automática: cuando cambias el signal, la vista se actualiza
   * - Con variable normal: deberías forzar la detección de cambios manualmente
   *
   * Valor inicial: 'all' (mostrar todas las tareas por defecto)
   */
  filtroActivo = signal<FiltroTarea>('all');

  // ============ OUTPUTS (Eventos que emite) ============

  /**
   * alCambiarFiltro - Output que emite cuando el usuario cambia el filtro
   *
   * ¿Para qué sirve?
   * - El componente padre (AppComponent o task-list) escuchará este evento
   * - Cuando el usuario hace clic en "Completadas", este componente emite 'completed'
   * - El padre recibe el evento y puede filtrar las tareas en consecuencia
   *
   * Tipo: FiltroTarea ('all' | 'completed' | 'pending')
   */
  alCambiarFiltro = output<FiltroTarea>();

  // ============ MÉTODOS ============

  /**
   * cambiarFiltro() - Cambia el filtro activo
   *
   * ¿Cuándo se ejecuta?
   * - Cuando el usuario hace clic en un botón de filtro
   *
   * ¿Qué hace?
   * 1. Actualiza el signal filtroActivo con el nuevo filtro
   * 2. Emite el evento alCambiarFiltro para notificar al padre
   *
   * Parámetros:
   * - filtro: FiltroTarea → El nuevo filtro seleccionado
   *
   * Flujo:
   * Usuario clic en "Completadas" → cambiarFiltro('completed') →
   * filtroActivo.set('completed') → alCambiarFiltro.emit('completed') →
   * Padre recibe el evento y filtra las tareas
   */
  cambiarFiltro(filtro: FiltroTarea): void {
    this.filtroActivo.set(filtro);
    this.alCambiarFiltro.emit(filtro);
  }

  /**
   * esFiltroActivo() - Verifica si un filtro es el activo
   *
   * ¿Para qué sirve?
   * - Para aplicar estilos CSS al botón del filtro activo
   * - Ejemplo: el botón "Todas" se ve diferente cuando está seleccionado
   *
   * Parámetros:
   * - filtro: FiltroTarea → El filtro a verificar
   *
   * Retorna:
   * - true: El filtro es el activo actualmente
   * - false: El filtro NO es el activo
   */
  esFiltroActivo(filtro: FiltroTarea): boolean {
    return this.filtroActivo() === filtro;
  }
}
