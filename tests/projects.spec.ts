import { describe, expect, it } from 'vitest'
import { mountApp } from './helpers'
import * as projectData from '@/data/projects'
import { otherWork, projects } from '@/data/projects'
import { shortTitle } from '@/components/projects/projectArt'

const BLOCKED_REPOS = [
  'sonet-automatizacion-demo',
  'proyecto_luxTime',
  'Nodux',
]

const BROKEN_DEMOS = ['nexusodonto.chatcampuslands.com', 'luxtime-luxury.netlify.app']

describe('datos de proyectos', () => {
  it('mantiene el orden acordado', () => {
    expect(projects.map((p) => p.id)).toEqual([
      'g2-inspecciones',
      'proyecto-clasificado',
      'nodux',
      'grupo-vantor',
      'nexus-odonto-api',
      'nexus-odonto-chatbot',
      'healtlab',
      'inteligent-inventory',
      'gestion-mecanica',
      'liga-betplay',
      'abc-lms',
    ])
  })

  it('no incluye notas internas ni proyectos ocultos en el archivo público', () => {
    const data = JSON.stringify(projectData)
    expect(data).not.toMatch(/notaInterna|publicar|PENDIENTE/)
  })

  it('no incluye sonet-automatizacion-demo', () => {
    expect(projects.some((p) => p.id.includes('sonet'))).toBe(false)
  })

  it('cada proyecto es un caso de estudio y no inventa resultados vacíos', () => {
    for (const p of projects.filter((p) => p.id !== 'proyecto-clasificado')) {
      // `problem` es opcional: si no está confirmado se omite (no se muestra un TODO).
      if (p.problem !== undefined) expect(p.problem.trim().length).toBeGreaterThan(0)
      expect(p.summary.length).toBeGreaterThan(0)
      expect(p.tech.length).toBeGreaterThan(0)
      if (p.result !== undefined) expect(p.result.trim().length).toBeGreaterThan(0)
    }
  })

  it('usa solo enlaces https, sin repos bloqueados ni demos rotas', () => {
    const links = [...projects, ...otherWork].flatMap((p) => p.links)
    for (const link of links) {
      expect(link.url.startsWith('https://')).toBe(true)
      for (const blocked of [...BLOCKED_REPOS, ...BROKEN_DEMOS]) expect(link.url).not.toContain(blocked)
    }
  })

  it('no incluye proyectos retirados ni cifras de pruebas sin verificar', () => {
    const data = JSON.stringify(projectData)
    for (const id of ['agendabot', 'todo-hexagonal', 'transporte-migrations', 'dataset-editor', 'TrendGear', 'datasetEditorApp']) expect(data).not.toContain(id)
    expect(data).not.toMatch(/\d+\s+(archivos de prueba|tests)/i)
  })

  it('Nexus Odonto ya es público: enlaza a sus repos', () => {
    const urls = projects.flatMap((p) => p.links.map((l) => l.url))
    expect(urls).toContain('https://github.com/NexusOdonto/NexusOdontoBackend_Api')
    expect(urls).toContain('https://github.com/NexusOdonto/NexusOdonto_ChatBot_AI')
    expect(JSON.stringify(projectData)).not.toMatch(/código es privado/)
  })

  it('G2 Inspecciones va primero y, junto con Nodux, no tiene enlaces (proyectos privados)', () => {
    const g2 = projects[0]
    const nodux = projects.find((p) => p.id === 'nodux')
    expect(g2?.id).toBe('g2-inspecciones')
    expect(g2?.links).toEqual([])
    expect(nodux?.id).toBe('nodux')
    expect(nodux?.links).toEqual([])
  })

  it('El proyecto clasificado muestra solo un adelanto, sin stack ni enlaces', () => {
    expect(projects[1]).toEqual({
      id: 'proyecto-clasificado',
      title: 'Algo se está construyendo…',
      summary: 'Próximamente',
      highlights: [],
      tech: [],
      links: [],
    })
  })

  it('Grupo Vantor enlaza a su sitio', () => {
    const vantor = projects.find((p) => p.id === 'grupo-vantor')
    expect(vantor?.links).toEqual([{ label: 'Ver sitio', url: 'https://grupovantor.co' }])
  })

  it('hay entre 2 y 3 casos destacados', () => {
    const featured = projects.filter((p) => p.featured)
    expect(featured.length).toBeGreaterThanOrEqual(2)
    expect(featured.length).toBeLessThanOrEqual(3)
  })
})

describe('sección de proyectos', () => {
  it('muestra todos los proyectos en el orden acordado', () => {
    const slides = mountApp().findAll('#projects [aria-roledescription="diapositiva"]')
    projects.forEach((p, i) => {
      const title = shortTitle(p.title)
      expect(slides[i]!.attributes('aria-label')).toBe(String(title) + ', ' + String(i + 1) + ' de ' + String(projects.length))
    })
  })

  it('no muestra marcadores pendientes', () => {
    const text = mountApp().find('#projects').text()
    expect(text).not.toMatch(/TODO|PENDIENTE|Pendiente/)
  })

  it('enlaza a GitHub para ver más', () => {
    expect(mountApp().find('#projects a[href="https://github.com/melokaso1"]').exists()).toBe(true)
  })
})

describe('carrusel de proyectos', () => {
  it('se usa también en táctil: sin fila con scroll-snap, con swipe y pan-y', () => {
    const section = mountApp().find('#projects')
    const region = section.find('[aria-roledescription="carrusel"]')
    expect(region.exists()).toBe(true)
    expect(region.classes()).toContain('touch-pan-y')
    expect(section.find('.snap-x').exists()).toBe(false)
    expect(section.findAll('[aria-roledescription="diapositiva"]')).toHaveLength(projects.length)
  })

  it('tiene botones anterior/siguiente y puntos accesibles', async () => {
    const section = mountApp().find('#projects')
    expect(section.find('button[aria-label="Proyecto anterior"]').exists()).toBe(true)
    expect(section.find('button[aria-label="Proyecto siguiente"]').exists()).toBe(true)
    const dots = section.findAll('[aria-label="Elegir proyecto"] button')
    expect(dots).toHaveLength(projects.length)
    expect(dots[0]!.attributes('aria-current')).toBe('true')
  })
})
