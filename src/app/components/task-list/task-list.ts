/**
 * COMPONENTE: TaskList
 *
 * ¿Qué hace este componente?
 * - Muestra la LISTA COMPLETA de todas las tareas
 * - Obtiene las tareas desde el ServicioTareas
 * - Crea un <app-task-item> por cada tarea
 * - Maneja los eventos de eliminar y completar que vienen de los hijos
 *
 * Responsabilidades:
 * - Comunicarse con el servicio (inyección de dependencias)
 * - Pasar tareas a los componentes hijos (task-item)
 * - Escuchar eventos de los hijos y ejecutar acciones en el servicio
 */

import { Component, ChangeDetectionStrategy, inject, input, computed } from '@angular/core';
import { ServicioTareas } from '../../services/task.services';
import { TaskItem } from '../task-item/task-item';
import { Tarea } from '../../models/task.model';

/**
 * @Component - Decorador que marca esta clase como un componente
 *
 * Configuración:
 * - selector: 'app-task-list' → El tag HTML <app-task-list></app-task-list>
 * - imports: [TaskItem] → Importamos el componente hijo que vamos a usar
 * - templateUrl: Ruta al HTML
 * - styleUrl: Ruta al CSS
 * - changeDetection: OnPush para mejor rendimiento
 */
@Component({
  selector: 'app-task-list',
  imports: [TaskItem], // Importamos TaskItem para poder usarlo en el template
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskList {

  // ============ INYECCIÓN DE DEPENDENCIAS ============

  /**
   * inject() - Función moderna de Angular para inyectar servicios
   *
   * ¿Qué es inyección de dependencias?
   * - Es como "pedir prestado" un servicio a Angular
   * - Angular se encarga de crear y darte la instancia del servicio
   * - Como es un Singleton, todos los componentes comparten la MISMA instancia
   *
   * Sintaxis antigua (NO usar):
   * constructor(private servicioTareas: ServicioTareas) {}
   *
   * Sintaxis moderna (USAR):
   * private servicioTareas = inject(ServicioTareas);
   *
   * ¿Por qué private?
   * - Porque solo este componente necesita usarlo
   * - El template puede acceder a propiedades privadas (es una excepción)
   *
   * Analogía:
   * - Es como ir a la biblioteca (Angular) y pedir un libro (ServicioTareas)
   * - La biblioteca te da el libro y tú lo usas
   * - No necesitas saber CÓMO la biblioteca consiguió ese libro
   */
  private servicioTareas = inject(ServicioTareas);

  // ============ INPUTS (Datos opcionales que puede recibir) ============

  /**
   * tareasInput - Input OPCIONAL de tareas filtradas
   *
   * ¿Para qué sirve?
   * - Permite que el componente padre pase un array de tareas filtradas
   * - Si el padre pasa tareas, usamos esas (filtradas)
   * - Si NO pasa tareas, usamos todas las del servicio
   *
   * input<Tarea[]>() - Input opcional (puede ser undefined)
   * Si fuera obligatorio: input.required<Tarea[]>()
   *
   * Uso desde el padre:
   * <app-task-list [tareasInput]="tareasFiltradas()"></app-task-list>
   *
   * ¿Por qué "tareasInput" y no "tareas"?
   * - Para evitar confusión con la propiedad "tareas" que usamos en el template
   * - tareasInput = lo que recibimos del padre
   * - tareas = lo que realmente usamos (puede ser del input o del servicio)
   */
  tareasInput = input<Tarea[]>();

  // ============ PROPIEDADES (Datos que expone el componente) ============

  /**
   * tareas - Computed signal que decide qué tareas mostrar
   *
   * ¿Cómo funciona?
   * - computed() evalúa la expresión cada vez que sus dependencias cambian
   * - Dependencias: tareasInput() y servicioTareas.tareas()
   *
   * Lógica:
   * 1. Intenta obtener tareasInput()
   * 2. Si tareasInput() existe (el padre pasó tareas), usa esas
   * 3. Si tareasInput() es undefined, usa this.servicioTareas.tareas()
   *
   * Operador ??:
   * - Es el operador "nullish coalescing"
   * - tareasInput() ?? servicioTareas.tareas()
   * - Significa: "usa tareasInput() SI existe, sino usa servicioTareas.tareas()"
   * - Similar a: tareasInput() || servicioTareas.tareas() pero más preciso
   *
   * Ejemplo:
   * - Sin input: <app-task-list></app-task-list>
   *   → tareasInput() es undefined
   *   → tareas() retorna servicioTareas.tareas() (todas)
   *
   * - Con input: <app-task-list [tareasInput]="tareasFiltradas()"></app-task-list>
   *   → tareasInput() tiene valor (tareas filtradas)
   *   → tareas() retorna tareasInput() (solo filtradas)
   */
  tareas = computed(() => this.tareasInput() ?? this.servicioTareas.tareas());

  // ============ MÉTODOS (Acciones que puede hacer el componente) ============

  /**
   * eliminarTarea() - Elimina una tarea
   *
   * ¿Cuándo se ejecuta?
   * - Cuando un <app-task-item> hijo emite el evento (alEliminar)
   *
   * ¿Qué hace?
   * 1. Recibe el ID de la tarea a eliminar
   * 2. Llama al método eliminarTarea() del servicio
   * 3. El servicio actualiza el signal
   * 4. Este componente se re-renderiza automáticamente
   *
   * Parámetros:
   * - id: string → El ID de la tarea a eliminar
   *
   * Flujo completo:
   * Usuario clic en "Eliminar" → task-item emite (alEliminar) →
   * este método se ejecuta → servicio.eliminarTarea(id) →
   * signal se actualiza → vista se actualiza
   */
  eliminarTarea(id: string): void {
    this.servicioTareas.eliminarTarea(id);
  }

  /**
   * alternarCompletada() - Cambia el estado completada ↔ pendiente
   *
   * ¿Cuándo se ejecuta?
   * - Cuando un <app-task-item> hijo emite el evento (alAlternarCompletada)
   *
   * ¿Qué hace?
   * 1. Recibe el ID de la tarea
   * 2. Llama al método alternarCompletada() del servicio
   * 3. El servicio cambia el estado (true → false o false → true)
   * 4. El signal se actualiza
   * 5. La vista se re-renderiza mostrando el nuevo estado
   *
   * Parámetros:
   * - id: string → El ID de la tarea cuyo estado debe cambiar
   */
  alternarCompletada(id: string): void {
    this.servicioTareas.alternarCompletada(id);
  }
}
