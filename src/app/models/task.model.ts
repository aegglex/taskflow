export interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string; //opcional
  prioridad: 'low' | 'medium' | 'high';
  completada: boolean;
  creadaEn: Date;
  actualizadaEn?: Date; //no es requerido
}
