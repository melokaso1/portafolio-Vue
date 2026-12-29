export interface ProgresoProyecto {
  porcentaje: number
  hechos: number
  total: number
}

/** Valor de respaldo mientras carga o si no hay respuesta del servicio. */
export const PROGRESO_PROYECTO: ProgresoProyecto = {
  porcentaje: 25,
  hechos: 8,
  total: 32,
}
