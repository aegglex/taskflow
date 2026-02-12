import { Injectable, signal, computed } from '@angular/core';
import { Tarea } from '../models/task.model';

/**
 * @Injectable - Decorador que marca esta clase como un SERVICIO inyectable
 *
 * ¿Qué significa?
 * - Le dice a Angular: "Esta clase puede ser inyectada en componentes"
 * - Es como decirle: "Esta es una herramienta que otros pueden usar"
 *
 * providedIn: 'root' - PATRÓN SINGLETON
 * - 'root' significa que Angular creará UNA SOLA INSTANCIA de este servicio
 * - Todos los componentes compartirán la MISMA instancia
 * - Es como tener UNA SOLA libreta de tareas que todos consultan
 */
@Injectable({
  providedIn: 'root'
})
export class ServicioTareas {

  // ============ PROPIEDADES (Las cosas que TIENE el servicio) ============

  /**
   * 🔒 PRIVATE - Solo este servicio puede ver/usar esto
   *
   * CLAVE_STORAGE: El nombre de la "caja" donde guardamos las tareas en LocalStorage
   * - Es como el nombre de un archivo donde guardas tus apuntes
   * - readonly: nadie (ni siquiera este servicio) puede cambiar este nombre después
   *
   * ¿Por qué privado?
   * - Los componentes NO necesitan saber cómo se llama la caja
   * - Es un detalle interno de implementación
   * - Si mañana cambias el nombre, los componentes no se enteran
   */
  private readonly CLAVE_STORAGE = 'taskflow-tasks';

  /**
   * 🔒 PRIVATE - El Signal original que contiene el array de tareas
   *
   * ¿Qué es un Signal?
   * - Es un contenedor "reactivo" que avisa cuando su valor cambia
   * - Cuando las tareas cambian, los componentes se actualizan automáticamente
   *
   * ¿Por qué privado?
   * - Para que NADIE pueda hacer: señalTareas.set([]) y borrar todo
   * - Solo este servicio puede modificarlo de forma controlada
   * - Es como tener el original de un documento bajo llave
   *
   * this.cargarTareasDesdeStorage():
   * - Al crear el servicio, carga las tareas guardadas en LocalStorage
   * - Es como abrir tu libreta de tareas al empezar el día
   */
  private señalTareas = signal<Tarea[]>(this.cargarTareasDesdeStorage());

  /**
   * 🔓 PUBLIC - Los componentes PUEDEN acceder a esto
   *
   * tareas: Versión de SOLO LECTURA del signal de tareas
   * - asReadonly() hace que sea imposible modificarlo desde fuera
   * - Los componentes pueden VER las tareas, pero NO modificarlas directamente
   * - Es como darle a alguien una fotocopia en lugar del original
   *
   * Uso en componentes:
   * - this.servicioTareas.tareas() → Obtiene el array de tareas ✅
   * - this.servicioTareas.tareas.set([]) → ❌ ERROR! Es readonly
   */
  public tareas = this.señalTareas.asReadonly();

  /**
   * 🔓 PUBLIC - Computed Signals (valores calculados automáticamente)
   *
   * ¿Qué es computed()?
   * - Es un signal que se calcula AUTOMÁTICAMENTE basado en otro signal
   * - Cuando señalTareas cambia, estos se recalculan solos
   * - NO necesitas actualizarlos manualmente
   *
   * totalTareas: Cuenta cuántas tareas hay en total
   * - Se recalcula cada vez que agregas/eliminas una tarea
   * - Ejemplo: si tienes 5 tareas, totalTareas() devuelve 5
   *
   * ¿Por qué público?
   * - Los componentes quieren mostrar: "Tienes 5 tareas"
   */
  public totalTareas = computed(() => this.señalTareas().length);

  /**
   * tareasCompletadas: Cuenta cuántas tareas están marcadas como completadas
   * - filter() filtra solo las tareas donde completada === true
   * - .length cuenta cuántas quedaron después del filtro
   */
  public tareasCompletadas = computed(() =>
    this.señalTareas().filter(tarea => tarea.completada).length
  );

  /**
   * tareasPendientes: Cuenta cuántas tareas NO están completadas
   * - !tarea.completada significa "NOT completada" (pendiente)
   */
  public tareasPendientes = computed(() =>
    this.señalTareas().filter(tarea => !tarea.completada).length
  );

  /**
   * CONSTRUCTOR - Se ejecuta UNA VEZ cuando Angular crea el servicio
   *
   * ¿Cuándo se ejecuta?
   * - La primera vez que un componente necesita este servicio
   * - Gracias a providedIn: 'root', solo se ejecuta UNA VEZ en toda la app
   *
   * ¿Qué hace?
   * - En este caso, solo imprime un mensaje en la consola
   * - Útil para debugging (saber cuándo se inicializa el servicio)
   */
  constructor() {
    console.log('ServicioTareas inicializado');
  }

  // ============ MÉTODOS PÚBLICOS (Acciones que los componentes PUEDEN usar) ============

  /**
   * 🔓 PUBLIC - agregarTarea()
   *
   * ¿Qué hace?
   * - Crea una nueva tarea y la agrega a la lista
   *
   * Parámetros:
   * - datosTarea: Un objeto con titulo, descripcion, prioridad
   * - Omit<Tarea, 'id' | 'creadaEn' | 'completada'> significa:
   *   "Dame una Tarea PERO sin id, creadaEn, completada"
   *   Porque esos los genera automáticamente el servicio
   *
   * Retorna:
   * - La tarea completa recién creada (con id, creadaEn, etc.)
   *
   * Ejemplo de uso en un componente:
   * this.servicioTareas.agregarTarea({
   *   titulo: 'Pasear al perro',
   *   descripcion: 'En el parque',
   *   prioridad: 'high'
   * });
   */
  public agregarTarea(datosTarea: Omit<Tarea, 'id' | 'creadaEn' | 'completada'>): Tarea {
    // Crear el objeto de la nueva tarea
    const nuevaTarea: Tarea = {
      id: crypto.randomUUID(),        // Genera un ID único (UUID)
      ...datosTarea,                  // Copia titulo, descripcion, prioridad del parámetro
      completada: false,              // Siempre empieza como no completada
      creadaEn: new Date()           // Fecha actual
    };

    /**
     * Actualizar el signal con la nueva tarea
     *
     * ¿Qué hace .update()?
     * - Recibe una función que toma el valor actual y retorna el nuevo valor
     * - tareas => [...tareas, nuevaTarea] significa:
     *   1. Toma el array actual (tareas)
     *   2. Crea un NUEVO array con todas las tareas anteriores (...tareas)
     *   3. Y agrega la nueva al final (nuevaTarea)
     *
     * ¿Por qué [...tareas, nuevaTarea] en lugar de tareas.push()?
     * - Inmutabilidad: NO modificamos el array original
     * - Creamos un nuevo array
     * - Esto permite que Angular detecte el cambio y actualice la vista
     */
    this.señalTareas.update(tareas => [...tareas, nuevaTarea]);

    // Guardar en LocalStorage automáticamente
    this.guardarTareasEnStorage();

    // Retornar la tarea creada (útil si el componente la necesita)
    return nuevaTarea;
  }

  /**
   * 🔓 PUBLIC - obtenerTareaPorId()
   *
   * ¿Qué hace?
   * - Busca una tarea específica por su ID
   *
   * Retorna:
   * - La tarea si la encuentra
   * - undefined si no existe ninguna tarea con ese ID
   *
   * Uso:
   * const tarea = this.servicioTareas.obtenerTareaPorId('abc-123');
   * if (tarea) {
   *   console.log(tarea.titulo);
   * }
   */
  public obtenerTareaPorId(id: string): Tarea | undefined {
    // .find() busca en el array y retorna el primer elemento que cumpla la condición
    return this.señalTareas().find(tarea => tarea.id === id);
  }

  /**
   * 🔓 PUBLIC - actualizarTarea()
   *
   * ¿Qué hace?
   * - Modifica los campos de una tarea existente
   *
   * Parámetros:
   * - id: El ID de la tarea a actualizar
   * - actualizaciones: Un objeto con los campos que quieres cambiar
   *   Partial<...> significa que puedes enviar solo algunos campos
   *   Ejemplo: { titulo: 'Nuevo título' } sin enviar descripcion ni prioridad
   *
   * Retorna:
   * - void (no retorna nada)
   *
   * Uso:
   * this.servicioTareas.actualizarTarea('abc-123', {
   *   titulo: 'Nuevo título',
   *   prioridad: 'high'
   * });
   */
  public actualizarTarea(id: string, actualizaciones: Partial<Omit<Tarea, 'id' | 'creadaEn'>>): void {
    /**
     * .update() actualiza el signal
     * .map() recorre TODAS las tareas y retorna un nuevo array
     *
     * Para cada tarea:
     * - Si tarea.id === id (es la que queremos actualizar):
     *   → { ...tarea, ...actualizaciones, actualizadaEn: new Date() }
     *   Esto significa: copia la tarea original, aplica los cambios, y actualiza la fecha
     *
     * - Si NO es la que buscamos:
     *   → tarea (la dejamos igual)
     */
    this.señalTareas.update(tareas =>
      tareas.map(tarea =>
        tarea.id === id
          ? { ...tarea, ...actualizaciones, actualizadaEn: new Date() }
          : tarea
      )
    );

    this.guardarTareasEnStorage();
  }

  /**
   * 🔓 PUBLIC - eliminarTarea()
   *
   * ¿Qué hace?
   * - Elimina una tarea de la lista
   *
   * Parámetros:
   * - id: El ID de la tarea a eliminar
   *
   * Uso:
   * this.servicioTareas.eliminarTarea('abc-123');
   */
  public eliminarTarea(id: string): void {
    /**
     * .filter() crea un NUEVO array con solo las tareas que cumplan la condición
     *
     * tarea => tarea.id !== id significa:
     * - Quédate con todas las tareas EXCEPTO la que tiene este id
     * - En otras palabras: "filtra todas menos la que quiero eliminar"
     */
    this.señalTareas.update(tareas => tareas.filter(tarea => tarea.id !== id));

    this.guardarTareasEnStorage();
  }

  /**
   * 🔓 PUBLIC - alternarCompletada()
   *
   * ¿Qué hace?
   * - Cambia el estado de una tarea: completada ↔ pendiente
   * - Si estaba completada, la marca como pendiente
   * - Si estaba pendiente, la marca como completada
   *
   * Uso:
   * this.servicioTareas.alternarCompletada('abc-123');
   */
  public alternarCompletada(id: string): void {
    this.señalTareas.update(tareas =>
      tareas.map(tarea =>
        tarea.id === id
          ? {
              ...tarea,
              completada: !tarea.completada,  // ! invierte el valor (true → false, false → true)
              actualizadaEn: new Date()
            }
          : tarea
      )
    );

    this.guardarTareasEnStorage();
  }

  /**
   * 🔓 PUBLIC - obtenerTareasPorEstado()
   *
   * ¿Qué hace?
   * - Filtra las tareas según su estado
   *
   * Parámetros:
   * - estado: 'all' | 'completed' | 'pending'
   *
   * Retorna:
   * - Un array con las tareas filtradas
   *
   * Uso:
   * const pendientes = this.servicioTareas.obtenerTareasPorEstado('pending');
   */
  public obtenerTareasPorEstado(estado: 'all' | 'completed' | 'pending'): Tarea[] {
    const todasLasTareas = this.señalTareas();

    /**
     * switch: evalúa la variable 'estado' y ejecuta el caso correspondiente
     */
    switch (estado) {
      case 'completed':
        // Retorna solo las completadas
        return todasLasTareas.filter(tarea => tarea.completada);

      case 'pending':
        // Retorna solo las pendientes
        return todasLasTareas.filter(tarea => !tarea.completada);

      default:
        // Si es 'all' o cualquier otro valor, retorna todas
        return todasLasTareas;
    }
  }

  /**
   * 🔓 PUBLIC - limpiarTodasLasTareas()
   *
   * ¿Qué hace?
   * - Elimina TODAS las tareas
   * - Útil para testing o para resetear la app
   *
   * Uso:
   * this.servicioTareas.limpiarTodasLasTareas();
   */
  public limpiarTodasLasTareas(): void {
    this.señalTareas.set([]);  // set([]) establece el signal como array vacío
    localStorage.removeItem(this.CLAVE_STORAGE);  // Borra del LocalStorage
  }

  // ============ MÉTODOS PRIVADOS (Lógica interna que SOLO este servicio usa) ============

  /**
   * 🔒 PRIVATE - guardarTareasEnStorage()
   *
   * ¿Qué hace?
   * - Guarda todas las tareas en LocalStorage (navegador)
   *
   * ¿Por qué privado?
   * - Los componentes NO necesitan saber CÓMO se guardan las tareas
   * - Este método se llama automáticamente desde agregarTarea, actualizarTarea, etc.
   * - Es un detalle de implementación interna
   * - Si mañana cambias LocalStorage por IndexedDB, los componentes no se enteran
   *
   * ¿Cómo funciona?
   * 1. Obtiene todas las tareas del signal
   * 2. Las convierte a JSON (texto) con JSON.stringify()
   * 3. Las guarda en localStorage con la clave 'taskflow-tasks'
   *
   * try-catch:
   * - try: intenta ejecutar el código
   * - catch: si hay un error (localStorage lleno, etc.), lo captura y muestra en consola
   */
  private guardarTareasEnStorage(): void {
    try {
      const tareasJson = JSON.stringify(this.señalTareas());
      localStorage.setItem(this.CLAVE_STORAGE, tareasJson);
    } catch (error) {
      console.error('Error guardando tareas en LocalStorage:', error);
    }
  }

  /**
   * 🔒 PRIVATE - cargarTareasDesdeStorage()
   *
   * ¿Qué hace?
   * - Carga las tareas guardadas desde LocalStorage
   *
   * ¿Por qué privado?
   * - Solo se llama UNA VEZ al inicializar el servicio (en el constructor del signal)
   * - Los componentes no necesitan recargar manualmente
   * - Es lógica interna de inicialización
   *
   * ¿Cómo funciona?
   * 1. Intenta obtener las tareas de localStorage
   * 2. Si no hay nada guardado, retorna array vacío []
   * 3. Si hay algo, lo convierte de JSON a objetos JavaScript
   * 4. Convierte las fechas de string a objetos Date (porque JSON no guarda Dates)
   * 5. Retorna el array de tareas
   *
   * Retorna:
   * - Tarea[]: Array de tareas (puede ser vacío si no hay nada guardado)
   */
  private cargarTareasDesdeStorage(): Tarea[] {
    try {
      // Intenta obtener las tareas de localStorage
      const tareasJson = localStorage.getItem(this.CLAVE_STORAGE);

      // Si no hay nada guardado, retorna array vacío
      if (!tareasJson) {
        return [];
      }

      // Convierte el JSON (texto) a objetos JavaScript
      const tareas = JSON.parse(tareasJson);

      /**
       * Convertir las fechas de string a Date
       *
       * ¿Por qué?
       * - JSON.stringify() convierte Date a string
       * - JSON.parse() NO los convierte de vuelta a Date automáticamente
       * - Hay que hacerlo manualmente
       *
       * .map() recorre cada tarea y la transforma:
       * - ...tarea: copia todos los campos
       * - creadaEn: new Date(tarea.creadaEn): convierte el string a Date
       * - actualizadaEn: si existe, lo convierte a Date; si no, undefined
       */
      return tareas.map((tarea: any) => ({
        ...tarea,
        creadaEn: new Date(tarea.creadaEn),
        actualizadaEn: tarea.actualizadaEn ? new Date(tarea.actualizadaEn) : undefined
      }));
    } catch (error) {
      console.error('Error cargando tareas desde LocalStorage:', error);
      return [];
    }
  }
}
