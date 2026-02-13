/**
 * COMPONENTE PRINCIPAL: App
 *
 * Componente raíz que coordina toda la aplicación.
 * Layout: Header + Drawer deslizable + Área principal + FAB + Modal
 *
 * - Header: Icono de navegación + título
 * - Drawer: Filtros de tareas
 * - Main: Dashboard (vista "Todas") o lista filtrada + barra de prioridad
 * - FAB: Botón flotante para crear tarea
 * - Modal: Formulario de creación de tarea
 */

import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { TaskForm } from './components/task-form/task-form';
import { TaskFilters, FiltroTarea } from './components/task-filters/task-filters';
import { TaskList } from './components/task-list/task-list';
import { ServicioTareas } from './services/task.services';
import { Tarea } from './models/task.model';

/**
 * Tipo para los criterios de ordenamiento.
 * - 'fecha': Ordena por fecha de creación
 * - 'prioridad': Ordena por nivel de prioridad
 * - 'completada': Ordena por estado completada/pendiente (solo vista "Todas")
 */
export type OrdenTarea = 'fecha' | 'prioridad' | 'completada';

@Component({
  selector: 'app-root',
  imports: [
    TaskForm,
    TaskFilters,
    TaskList
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {

  // ============ INYECCIÓN DE DEPENDENCIAS ============

  private servicioTareas = inject(ServicioTareas);

  // ============ MÉTRICAS (del servicio) ============

  totalTareas = this.servicioTareas.totalTareas;
  tareasCompletadas = this.servicioTareas.tareasCompletadas;
  tareasPendientes = this.servicioTareas.tareasPendientes;

  /**
   * Porcentajes para la barra partida del dashboard.
   */
  porcentajeCompletadas = computed(() => {
    const total = this.totalTareas();
    return total === 0 ? 0 : Math.round((this.tareasCompletadas() / total) * 100);
  });

  porcentajePendientes = computed(() => {
    const total = this.totalTareas();
    return total === 0 ? 0 : Math.round((this.tareasPendientes() / total) * 100);
  });

  // ============ ESTADO DE FILTROS ============

  filtroActual = signal<FiltroTarea>('all');

  // ============ ESTADO DE ORDENAMIENTO ============

  /**
   * ordenActual - El criterio de ordenamiento seleccionado.
   * ordenAscendente - La dirección del ordenamiento (true = ascendente, false = descendente).
   *
   * Al hacer clic en el mismo criterio se alterna la dirección.
   * Al cambiar de criterio se reinicia a descendente.
   */
  ordenActual = signal<OrdenTarea>('fecha');
  ordenAscendente = signal(false);

  // ============ TAREAS FILTRADAS Y ORDENADAS ============

  /**
   * tareasFiltradas - Computed que filtra Y ordena las tareas.
   * Depende de: filtroActual, ordenActual, ordenAscendente, y las tareas del servicio.
   */
  tareasFiltradas = computed(() => {
    const tareas = this.servicioTareas.obtenerTareasPorEstado(this.filtroActual());
    return this.ordenarTareas(tareas);
  });

  // ============ MÉTRICAS DE PRIORIDAD (para vistas filtradas) ============

  tareasAlta = computed(() =>
    this.tareasFiltradas().filter(t => t.prioridad === 'high').length
  );

  tareasMedia = computed(() =>
    this.tareasFiltradas().filter(t => t.prioridad === 'medium').length
  );

  tareasBaja = computed(() =>
    this.tareasFiltradas().filter(t => t.prioridad === 'low').length
  );

  porcentajeAlta = computed(() => {
    const total = this.tareasFiltradas().length;
    return total === 0 ? 0 : Math.round((this.tareasAlta() / total) * 100);
  });

  porcentajeMedia = computed(() => {
    const total = this.tareasFiltradas().length;
    return total === 0 ? 0 : Math.round((this.tareasMedia() / total) * 100);
  });

  porcentajeBaja = computed(() => {
    const total = this.tareasFiltradas().length;
    return total === 0 ? 0 : Math.round((this.tareasBaja() / total) * 100);
  });

  // ============ ESTADO DEL DRAWER ============

  drawerAbierto = signal(false);

  alternarDrawer(): void {
    this.drawerAbierto.update(v => !v);
  }

  cerrarDrawer(): void {
    this.drawerAbierto.set(false);
  }

  // ============ ESTADO DEL MODAL ============

  modalAbierto = signal(false);

  abrirModal(): void {
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  // ============ MÉTODOS ============

  alCambiarFiltro(filtro: FiltroTarea): void {
    this.filtroActual.set(filtro);
    this.cerrarDrawer();
  }

  /**
   * cambiarOrden - Cambia el criterio de ordenamiento.
   *
   * Si haces clic en el mismo criterio que ya está activo,
   * se alterna la dirección (ascendente ↔ descendente).
   * Si haces clic en un criterio diferente, se selecciona
   * ese criterio y se pone en descendente por defecto.
   */
  cambiarOrden(orden: OrdenTarea): void {
    if (this.ordenActual() === orden) {
      this.ordenAscendente.update(v => !v);
    } else {
      this.ordenActual.set(orden);
      this.ordenAscendente.set(false);
    }
  }

  /**
   * esOrdenActivo - Verifica si un criterio de orden está seleccionado.
   */
  esOrdenActivo(orden: OrdenTarea): boolean {
    return this.ordenActual() === orden;
  }

  // ============ MÉTODOS PRIVADOS ============

  /**
   * ordenarTareas - Ordena un array de tareas según el criterio y dirección actuales.
   *
   * Mapa de prioridades: high=3, medium=2, low=1
   * Esto permite ordenar numéricamente (alta primero en descendente).
   */
  private ordenarTareas(tareas: Tarea[]): Tarea[] {
    const orden = this.ordenActual();
    const asc = this.ordenAscendente();
    const prioridadMap: Record<string, number> = { high: 3, medium: 2, low: 1 };

    return [...tareas].sort((a, b) => {
      let comparacion = 0;

      switch (orden) {
        case 'fecha':
          comparacion = a.creadaEn.getTime() - b.creadaEn.getTime();
          break;
        case 'prioridad':
          comparacion = prioridadMap[a.prioridad] - prioridadMap[b.prioridad];
          break;
        case 'completada':
          comparacion = (a.completada ? 1 : 0) - (b.completada ? 1 : 0);
          break;
      }

      return asc ? comparacion : -comparacion;
    });
  }
}
