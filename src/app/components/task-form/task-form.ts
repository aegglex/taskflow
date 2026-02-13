/**
 * COMPONENTE: TaskForm
 *
 * ¿Qué hace este componente?
 * - Muestra un FORMULARIO para crear nuevas tareas
 * - Tiene campos: título, descripción, prioridad
 * - VALIDA los datos antes de enviarlos
 * - Envía los datos al servicio para crear la tarea
 *
 * Conceptos nuevos:
 * - Reactive Forms (formularios reactivos)
 * - FormGroup, FormControl
 * - Validators (validaciones)
 */

import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ServicioTareas } from '../../services/task.services';

/**
 * @Component - Decorador del componente
 *
 * imports: [ReactiveFormsModule]
 * - ReactiveFormsModule: Necesario para usar formularios reactivos
 * - Proporciona directivas como [formGroup], formControlName, etc.
 */
@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule], // Importamos el módulo de formularios reactivos
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskForm {

  // ============ INYECCIÓN DE DEPENDENCIAS ============

  /**
   * Inyectamos el servicio para poder crear tareas
   */
  private servicioTareas = inject(ServicioTareas);

  // ============ OUTPUTS ============

  /**
   * tareaCreada - Se emite cuando se crea una tarea exitosamente.
   * El componente padre (App) escucha este evento para cerrar el modal.
   */
  tareaCreada = output<void>();

  // ============ REACTIVE FORM ============

  /**
   * formularioTarea - El FormGroup principal del formulario
   *
   * ¿Qué es un FormGroup?
   * - Es un GRUPO de controles (inputs) relacionados
   * - Cada control representa un campo del formulario
   * - Maneja el estado y validación de todo el formulario
   *
   * ¿Qué es un FormControl?
   * - Representa UN SOLO campo del formulario
   * - Tiene un valor inicial y validaciones
   *
   * Sintaxis:
   * new FormControl(valorInicial, [validaciones])
   *
   * Validadores comunes:
   * - Validators.required → Campo obligatorio
   * - Validators.minLength(n) → Mínimo n caracteres
   * - Validators.maxLength(n) → Máximo n caracteres
   * - Validators.email → Email válido
   * - Validators.min(n) → Número mínimo
   * - Validators.max(n) → Número máximo
   *
   * Analogía:
   * - FormGroup = Una carpeta que contiene varios formularios
   * - FormControl = Un formulario individual dentro de la carpeta
   */
  formularioTarea = new FormGroup({
    /**
     * titulo - Campo de título
     * - Valor inicial: '' (string vacío)
     * - Validaciones:
     *   - required: No puede estar vacío
     *   - minLength(3): Mínimo 3 caracteres
     */
    titulo: new FormControl('', [
      Validators.required,
      Validators.minLength(3)
    ]),

    /**
     * descripcion - Campo de descripción
     * - Valor inicial: '' (string vacío)
     * - Validaciones:
     *   - maxLength(200): Máximo 200 caracteres
     * - NO es required, es opcional
     */
    descripcion: new FormControl('', [
      Validators.maxLength(200)
    ]),

    /**
     * prioridad - Campo de prioridad
     * - Valor inicial: 'medium' (valor por defecto)
     * - Validaciones:
     *   - required: Debe seleccionar una opción
     */
    prioridad: new FormControl<'low' | 'medium' | 'high'>('medium', [
      Validators.required
    ])
  });

  // ============ MÉTODOS ============

  /**
   * alEnviar() - Se ejecuta cuando el usuario envía el formulario
   *
   * ¿Cuándo se ejecuta?
   * - Cuando el usuario presiona el botón "Crear Tarea"
   * - O cuando presiona Enter en un campo del formulario
   *
   * ¿Qué hace?
   * 1. Verifica si el formulario es válido
   * 2. Si es válido, obtiene los valores
   * 3. Llama al servicio para crear la tarea
   * 4. Limpia el formulario
   *
   * Flujo:
   * Usuario llena formulario → Presiona "Crear" →
   * alEnviar() se ejecuta → Valida →
   * servicioTareas.agregarTarea() → Tarea creada →
   * formulario se limpia → Listo para crear otra tarea
   */
  alEnviar(): void {
    // Verificar si el formulario es válido
    if (this.formularioTarea.valid) {
      // Obtener los valores del formulario
      const valores = this.formularioTarea.value;

      // Crear la tarea con el servicio
      // Como titulo y prioridad son required, siempre existirán
      // descripcion es opcional, puede ser undefined
      this.servicioTareas.agregarTarea({
        titulo: valores.titulo!,           // ! le dice a TypeScript: "confía, este valor existe"
        descripcion: valores.descripcion || undefined,
        prioridad: valores.prioridad!
      });

      // Limpiar el formulario después de crear la tarea
      this.formularioTarea.reset({
        titulo: '',
        descripcion: '',
        prioridad: 'medium' // Valor por defecto
      });

      // Notificar al padre que se creó la tarea (para cerrar el modal)
      this.tareaCreada.emit();
    } else {
      // Si el formulario NO es válido, marcar todos los campos como "touched"
      // Esto hace que se muestren los errores de validación
      this.formularioTarea.markAllAsTouched();
    }
  }

  /**
   * obtenerError() - Obtiene el mensaje de error de un campo específico
   *
   * ¿Para qué sirve?
   * - Para mostrar mensajes de error en el template
   * - Ejemplo: "El título debe tener al menos 3 caracteres"
   *
   * Parámetros:
   * - nombreCampo: El nombre del FormControl ('titulo', 'descripcion', etc.)
   *
   * Retorna:
   * - string con el mensaje de error
   * - '' (string vacío) si no hay error
   *
   * ¿Cómo funciona?
   * - Obtiene el FormControl
   * - Verifica si tiene errores
   * - Retorna el mensaje apropiado según el tipo de error
   */
  obtenerError(nombreCampo: string): string {
    const control = this.formularioTarea.get(nombreCampo);

    // Si el control no existe, retornar vacío
    if (!control) return '';

    // Solo mostrar errores si el campo ha sido tocado o el formulario fue enviado
    if (!control.touched) return '';

    // Verificar cada tipo de error y retornar el mensaje apropiado
    if (control.hasError('required')) {
      return 'Este campo es obligatorio';
    }

    if (control.hasError('minlength')) {
      const minLength = control.getError('minlength').requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    if (control.hasError('maxlength')) {
      const maxLength = control.getError('maxlength').requiredLength;
      return `Máximo ${maxLength} caracteres`;
    }

    return '';
  }

  /**
   * esInvalido() - Verifica si un campo es inválido y fue tocado
   *
   * ¿Para qué sirve?
   * - Para aplicar estilos CSS cuando un campo tiene errores
   * - Ejemplo: borde rojo en un campo con error
   *
   * Parámetros:
   * - nombreCampo: El nombre del FormControl
   *
   * Retorna:
   * - true: El campo es inválido Y fue tocado por el usuario
   * - false: El campo es válido O no ha sido tocado
   *
   * ¿Por qué "touched"?
   * - No queremos mostrar errores en campos que el usuario ni siquiera ha visto
   * - Solo mostramos errores después de que el usuario interactuó con el campo
   */
  esInvalido(nombreCampo: string): boolean {
    const control = this.formularioTarea.get(nombreCampo);
    return !!(control && control.invalid && control.touched);
  }
}
