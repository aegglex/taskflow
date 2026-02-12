/**
 * COMPONENTE PRINCIPAL: App
 *
 * Este es el componente RAÍZ de la aplicación
 * - Ensambla todos los demás componentes
 * - Maneja el estado global (filtro actual)
 * - Coordina la comunicación entre componentes
 */

import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { TaskForm } from './components/task-form/task-form';
import { TaskFilters, FiltroTarea } from './components/task-filters/task-filters';
import { TaskList } from './components/task-list/task-list';
import { ServicioTareas } from './services/task.services';

@Component({
  selector: 'app-root',
  imports: [
    TaskForm,      // Formulario para crear tareas
    TaskFilters,   // Estadísticas y filtros
    TaskList       // Lista de tareas
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {

  // ============ INYECCIÓN DE DEPENDENCIAS ============

  /**
   * Inyectamos el servicio para obtener tareas filtradas
   */
  private servicioTareas = inject(ServicioTareas);

  // ============ ESTADO LOCAL ============

  /**
   * filtroActual - Signal que guarda el filtro seleccionado
   *
   * Valor inicial: 'all' (mostrar todas las tareas)
   *
   * ¿Por qué está aquí y no en task-filters?
   * - Este componente es el "coordinador" principal
   * - task-filters emite el evento, pero App lo maneja
   * - App le pasa las tareas filtradas a task-list
   */
  filtroActual = signal<FiltroTarea>('all');

  /**
   * tareasFiltradas - Computed signal que retorna las tareas filtradas
   *
   * ¿Qué es computed()?
   * - Una función que se ejecuta AUTOMÁTICAMENTE cuando sus dependencias cambian
   * - Dependencias: filtroActual() y servicioTareas.obtenerTareasPorEstado()
   *
   * ¿Cuándo se recalcula?
   * - Cuando filtroActual cambia (usuario selecciona otro filtro)
   * - Cuando el servicio cambia las tareas (agregar, eliminar, completar)
   *
   * Flujo:
   * 1. filtroActual() obtiene el filtro actual ('all', 'completed', 'pending')
   * 2. servicioTareas.obtenerTareasPorEstado() filtra las tareas según el filtro
   * 3. Retorna el array de tareas filtradas
   * 4. Si algo cambia, se recalcula automáticamente
   */
  tareasFiltradas = computed(() => {
    return this.servicioTareas.obtenerTareasPorEstado(this.filtroActual());
  });

  // ============ MÉTODOS ============

  /**
   * alCambiarFiltro() - Maneja el cambio de filtro
   *
   * ¿Cuándo se ejecuta?
   * - Cuando task-filters emite el evento (alCambiarFiltro)
   *
   * ¿Qué hace?
   * - Actualiza el signal filtroActual con el nuevo filtro
   * - Automáticamente tareasFiltradas se recalcula (porque es computed)
   *
   * Parámetros:
   * - filtro: FiltroTarea → El nuevo filtro seleccionado
   *
   * Flujo completo:
   * Usuario clic en "Completadas" → task-filters.cambiarFiltro('completed') →
   * task-filters.alCambiarFiltro.emit('completed') →
   * este método se ejecuta → filtroActual.set('completed') →
   * tareasFiltradas se recalcula → task-list se actualiza automáticamente
   */
  alCambiarFiltro(filtro: FiltroTarea): void {
    this.filtroActual.set(filtro);
  }
}
