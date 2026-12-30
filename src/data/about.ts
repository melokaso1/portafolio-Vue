/** "Sobre mí". */
export const aboutParagraphs: string[] = [
  'Soy desarrollador backend con casi 2 años de experiencia construyendo APIs y sistemas en C# y .NET.',
  'Soy líder de proyectos en ESSA (Grupo EPM), donde lidero el desarrollo de estos proyectos:',
  'Soy de Bogotá y vivo en Bucaramanga.',
  'Documento lo que construyo y dejo los sistemas fáciles de mantener y de correr con Docker.',
]

/** Proyectos liderados en ESSA. Agrega aquí los nuevos proyectos. */
export const aboutProjects: { name: string; description: string }[] = [
  { name: 'G2 Inspecciones', description: 'migración a .NET del sistema de inspecciones de seguridad industrial, con un equipo de 5 desarrolladores' },
  { name: 'Nodux', description: 'desarrollo e infraestructura de la plataforma de gestión de proyectos y sprints, con 9 proyectos gestionados' },
]

/**
 * Líneas que se muestran en pantalla. La de origen/ubicación se omite mientras profile.ts
 * ("Floridablanca, Santander") y esta lista ("Bucaramanga") se contradigan.
 */
export const aboutShown: string[] = aboutParagraphs.filter((line) => !/Bogotá|Bucaramanga|Floridablanca/.test(line))

export const profileFacts: { key: string; value: string }[] = [
  { key: 'nombre', value: 'Alejandro' },
  { key: 'experiencia', value: 'casi 2 años' },
  { key: 'origen', value: 'Bogotá, CO' },
  { key: 'ubicación', value: 'Bucaramanga, CO' },
  { key: 'enfoque', value: 'Backend .NET' },
  { key: 'inglés', value: 'B2' },
  { key: 'estado', value: 'DISPONIBLE' },
]
