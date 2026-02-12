/**
 * COMPONENTE: TaskItem
 *
 * ¿Qué hace este componente?
 * - Muestra UNA SOLA tarea en forma de tarjeta
 * - Recibe una tarea desde el componente padre (task-list)
 * - Permite marcar como completada (checkbox)
 * - Permite eliminar la tarea (botón de eliminar)
 *
 * Comunicación:
 * - INPUT: Recibe una tarea → input() tarea
 * - OUTPUT: Emite eventos → output() alEliminar, output() alAlternarCompletada
 */

import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { Tarea } from '../../models/task.model';
import { DatePipe } from '@angular/common';

/**
 * @Component - Decorador que marca esta clase como un componente de Angular
 *
 * Configuración:
 * - selector: El nombre del tag HTML personalizado
 * - imports: Otros componentes/pipes que este componente usa
 * - templateUrl: Ruta al archivo HTML
 * - styleUrl: Ruta al archivo CSS
 * - changeDetection: Estrategia de detección de cambios (OnPush = más eficiente)
 */
@Component({
  selector: 'app-task-item',
  imports: [DatePipe], // DatePipe: para formatear fechas en el template
  templateUrl: './task-item.html',
  styleUrl: './task-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush // Optimización de rendimiento
})
export class TaskItem {

  // ============ INPUTS (Datos que RECIBE desde el padre) ============

  /**
   * Sintaxis:
   * - input.required<Tipo>() → El input es OBLIGATORIO
   * - input<Tipo>() → El input es OPCIONAL (puede ser undefined)
   *
   * Uso en el padre (task-list):
   * <app-task-item [tarea]="miTarea"></app-task-item>
   */
  tarea = input.required<Tarea>();

  // ============ OUTPUTS (Eventos que EMITE hacia el padre) ============

  /**
   * ¿Por qué no modificar directamente?
   * - El hijo NO debe modificar datos directamente
   * - Solo AVISA al padre para que EL PADRE decida qué hacer
   * - Es una buena práctica de arquitectura (separación de responsabilidades)
   *
   * Sintaxis:
   * - output<Tipo>() → Crea un emisor de eventos
   *
   * Uso en el padre (task-list):
   * <app-task-item (alEliminar)="eliminarTarea($event)"></app-task-item>
   */

  /**
   * alEliminar - Se emite cuando el usuario presiona el botón de eliminar
   * Emite: El ID de la tarea a eliminar (string)
   */
  alEliminar = output<string>();

  /**
   * alAlternarCompletada - Se emite cuando el usuario marca/desmarca el checkbox
   * Emite: El ID de la tarea cuyo estado debe cambiar (string)
   */
  alAlternarCompletada = output<string>();

  // ============ MÉTODOS (Acciones que puede hacer el componente) ============

  /**
   * manejarEliminar() - Se ejecuta cuando el usuario presiona el botón eliminar
   *
   * ¿Qué hace?
   * 1. Obtiene el ID de la tarea actual
   * 2. Emite el evento alEliminar con ese ID
   * 3. El padre escucha este evento y ejecuta la eliminación real
   *
   * Flujo:
   * Usuario hace clic → manejarEliminar() → this.alEliminar.emit(id) → Padre recibe el ID → Servicio elimina la tarea
   */
  manejarEliminar(): void {
    const id = this.tarea().id;
    this.alEliminar.emit(id);
  }

  /**
   * manejarAlternarCompletada() - Se ejecuta cuando el usuario marca/desmarca el checkbox
   *
   * ¿Qué hace?
   * 1. Obtiene el ID de la tarea actual
   * 2. Emite el evento alAlternarCompletada con ese ID
   * 3. El padre escucha este evento y cambia el estado (completada ↔ pendiente)
   */
  manejarAlternarCompletada(): void {
    const id = this.tarea().id;
    this.alAlternarCompletada.emit(id);
  }

  /**
   * obtenerClasePrioridad() - Retorna una clase CSS según la prioridad
   *
   * ¿Por qué un método en lugar de poner la lógica en el template?
   * - Mantiene el template limpio y legible
   * - Facilita el testing y mantenimiento
   *
   * Retorna:
   * - 'priority-high' si la prioridad es 'high'
   * - 'priority-medium' si es 'medium'
   * - 'priority-low' si es 'low'
   *
   * Uso en template:
   * <div [class]="obtenerClasePrioridad()">
   */
  obtenerClasePrioridad(): string {
    return `priority-${this.tarea().prioridad}`;
  }
}
