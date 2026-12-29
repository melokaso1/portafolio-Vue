import type { Service } from '@/types'

/**
 * Servicios freelance. Cada uno se apoya en proyectos publicados del portafolio.
 * No incluir facturación DIAN ni pasarelas de pago hasta que Alejandro lo confirme.
 */
export const services: Service[] = [
  {
    id: 'apis-rest',
    title: 'APIs REST a la medida',
    description:
      'Diseño y construyo la API que tu producto necesita en C# y ASP.NET Core: modelo de datos, endpoints, JWT con roles (sesiones con refresh token en cookie HttpOnly, Secure y SameSite), hash Argon2id y documentación para que tu frontend o tus clientes la consuman.',
    examples: ['NexusOdonto API', 'HealtLab'],
  },
  {
    id: 'diseno-frontend',
    title: 'Diseño y frontend web',
    description:
      'De la idea en Figma a la página en Vue, responsiva y con animaciones sutiles. Si ya tienes diseño, lo construyo tal cual; si no, también lo diseño contigo.',
    examples: ['Grupo Vantor', 'este portafolio'],
  },
  {
    id: 'backend-agencias',
    title: 'Backend para agencias',
    description:
      'Apoyo a tu agencia con APIs, bases de datos e integraciones, y también con el diseño y el frontend si los necesitas: construyo tu diseño o lo diseño contigo. Trabajo en tu repositorio con pull requests y documentación.',
    examples: ['HealtLab', 'Inventario inteligente'],
  },
  {
    id: 'mantenimiento-dotnet',
    title: 'Mantenimiento de sistemas .NET',
    description:
      'Corrijo errores, agrego funcionalidades y ordeno sistemas existentes en .NET: migraciones con EF Core, PostgreSQL u Oracle y entornos fáciles de levantar con Docker.',
    examples: ['NexusOdonto API', 'Gestión de taller mecánico'],
  },
]
