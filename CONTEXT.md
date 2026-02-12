# Contexto del Proyecto TaskFlow

## Información General
- **Proyecto:** TaskFlow - Gestor de Tareas Personal
- **Stack:** Angular 21.1.4 + TypeScript + LocalStorage
- **Tiempo:** 3-4 horas (entrega viernes)
- **Nivel:** Junior, primer proyecto Angular

## Estado Actual
✅ Proyecto creado y corriendo en localhost:4200
✅ Node 22.17.1 + npm 10.9.4 + Angular CLI 21.1.4
✅ Standalone Components + Routing + CSS

## Requisitos Funcionales (MVP)
1. **CRUD de tareas:** crear, listar, editar, eliminar
2. **Campos:** título (req, min 3), descripción (opt, max 200), prioridad (baja/media/alta)
3. **Marcar como completada:** toggle con estilo visual diferente
4. **Filtros:** todas / pendientes / completadas
5. **Validaciones:** en tiempo real, botón deshabilitado si inválido
6. **Persistencia:** LocalStorage

## Modelo de Datos
```typescript
interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: Date;
  updatedAt?: Date;
}
```

## Estructura Esperada
```
src/app/
├── components/
│   ├── task-list/
│   ├── task-form/
│   ├── task-item/
│   └── task-filters/
├── services/
│   └── task.service.ts
├── models/
│   └── task.model.ts
├── app.component.ts
├── app.routes.ts
└── app.config.ts
```

## Requisitos Técnicos
- Angular 17+ (tenemos 21.1.4)
- Standalone Components ✅
- Reactive Forms (para formularios)
- Routing (mínimo 2 rutas)
- TypeScript tipado estricto
- Servicios para lógica de negocio

## Plan de Trabajo
1. Crear modelo (interface Task)
2. Crear servicio (TaskService con LocalStorage)
3. Crear componentes (lista, form, item, filtros)
4. Configurar rutas
5. Estilos y validaciones
6. Testing y documentación

## Notas Importantes
- Soy nuevo en Angular (vengo de aprender TypeScript)
- Necesito explicaciones claras
- Commits descriptivos y frecuentes
- README documentado
