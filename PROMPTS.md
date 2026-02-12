# Prompts Utilizados - TaskFlow

Este archivo documenta todos los prompts y preguntas realizadas durante el desarrollo del proyecto TaskFlow usando Claude Code como herramienta de apoyo.

---

## Fecha: 2026-02-11

### 1. Pregunta sobre tipo de dato para ID

**Prompt:**
> "que es mejor, que el id sea un number o un string?"

**Contexto:** Durante la definición del modelo de datos `Task`, surgió la duda sobre si usar `id: number` o `id: string`.

**Decisión tomada:** `id: string` usando `crypto.randomUUID()`

**Razón:**
- **Profesionalismo:** Es el estándar utilizado en APIs REST modernas y proyectos enterprise
- **Unicidad garantizada:** Los UUIDs tienen una probabilidad de colisión prácticamente nula (99.9999% de unicidad)
- **Escalabilidad:** Si en el futuro se conecta con un backend real, no habrá que refactorizar el tipo de dato
- **Buena práctica:** Demuestra conocimiento de estándares de la industria
- **JavaScript nativo:** `crypto.randomUUID()` está disponible nativamente en navegadores modernos, no requiere librerías adicionales

**Alternativa considerada:** `id: number` con `Date.now()` - Más simple pero menos robusto y profesional para producción

---

### 2. Ayuda con la creación del servicio de tareas

**Prompt:**
> "podrías ayudarme a hacer las bases para los servicios y comenta lo que vas haciendo para poder entender a detalle"

**Contexto:** Después de crear el modelo de datos, se necesitaba crear el servicio que manejara toda la lógica de negocio (CRUD, persistencia en LocalStorage, gestión de estado con signals).

**Proceso de aprendizaje:**

**Conceptos explicados paso a paso:**
1. **Programación Orientada a Objetos (POO):**
   - Qué es una clase (molde/plano)
   - Qué es un objeto/instancia (cosa creada desde el molde)
   - Qué son las propiedades (características/datos)
   - Qué son los métodos (acciones/funciones)
   - Qué es el constructor (inicializador)
   - Uso de `this` (referencia a sí mismo)

2. **Patrón Singleton:**
   - Qué significa `providedIn: 'root'`
   - Por qué es importante tener una sola instancia del servicio
   - Cómo todos los componentes comparten la misma instancia
   - Analogía: "una sola libreta de tareas compartida vs múltiples libretas independientes"

3. **Modificadores de acceso (public vs private):**
   - `public`: Lo que los componentes PUEDEN usar (API del servicio)
   - `private`: Detalles internos que solo el servicio necesita
   - Concepto de encapsulación
   - Por qué algunos métodos son públicos (agregarTarea, eliminarTarea, etc.)
   - Por qué otros son privados (guardarTareasEnStorage, cargarTareasDesdeStorage)

4. **Signals y reactividad:**
   - Qué es un signal (contenedor reactivo que avisa cuando cambia)
   - Diferencia entre signal privado y versión readonly pública
   - Computed signals (valores que se calculan automáticamente)
   - Inmutabilidad: por qué usar `[...tareas, nuevaTarea]` en lugar de `tareas.push()`

5. **LocalStorage:**
   - Cómo persistir datos en el navegador
   - Conversión de objetos a JSON y viceversa
   - Manejo de fechas (Date) en JSON
   - Try-catch para manejo de errores

**Implementación:**
- Se creó el archivo `src/app/services/task.services.ts`
- Nombres de clases, métodos y variables en **español** para facilitar el aprendizaje
- Código extensamente comentado con explicaciones pedagógicas
- Cada método incluye: qué hace, por qué es público/privado, cómo se usa, ejemplos
- Comentarios técnicos sobre decoradores (@Injectable) y patrones de diseño

**Notas importantes:**
- Los nombres en español son SOLO para fines de aprendizaje
- En proyectos profesionales se usa inglés por convención
- El código incluye explicaciones detalladas de conceptos avanzados (Omit, Partial, try-catch, arrow functions, etc.)
- Se priorizó la comprensión sobre la brevedad del código

**Resultado:**
- Servicio completamente funcional con CRUD completo
- Persistencia en LocalStorage
- Estado reactivo con signals
- Código documentado para facilitar el aprendizaje y comprensión

---
