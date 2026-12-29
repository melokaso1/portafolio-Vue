<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { PROGRESO_PROYECTO, type ProgresoProyecto } from '@/config/proyectoClasificado'

defineProps<{ active?: boolean }>()

const frases = ['Algo se está construyendo…', 'Clasificado'] as const
const reduced = useReducedMotion()
const root = ref<HTMLElement | null>(null)
const visible = ref(false)
const started = ref(false)
const texto = ref('')
const datos = ref<ProgresoProyecto>({ ...PROGRESO_PROYECTO })
const progreso = ref(0)
const marcado = ref(false)
const controller = new AbortController()
let fetchTimer: ReturnType<typeof setTimeout> | undefined

let observer: IntersectionObserver | null = null
let typeTimer: ReturnType<typeof setTimeout> | undefined
let progressTimer: ReturnType<typeof setInterval> | undefined
let frase = 0
let borrando = false

const stop = () => {
  clearTimeout(typeTimer)
  clearTimeout(progressTimer)
  typeTimer = undefined
  progressTimer = undefined
}

const escribir = () => {
  const actual = Array.from(frases[frase]!)
  let delay = 75
  const largo = Array.from(texto.value).length

  if (!borrando) {
    if (largo < actual.length) {
      texto.value = actual.slice(0, largo + 1).join('')
      if (largo + 1 === actual.length) {
        borrando = true
        delay = 2200
      }
    }
  } else if (largo > 0) {
    texto.value = actual.slice(0, largo - 1).join('')
    delay = largo === 1 ? 450 : 38
  }

  if (borrando && texto.value.length === 0) {
    borrando = false
    frase = (frase + 1) % frases.length
  }
  typeTimer = setTimeout(escribir, delay)
}

const avanzarProgreso = () => {
  clearTimeout(progressTimer)
  const destino = datos.value.porcentaje
  if (reduced.value) {
    progreso.value = destino
    marcado.value = true
    return
  }
  if (!visible.value) return
  const total = Math.abs(destino - progreso.value)
  const inicio = progreso.value
  const pasos = 40
  let paso = 0
  if (total === 0) {
    marcado.value = true
    return
  }
  const avanzar = () => {
    paso += 1
    const t = paso / pasos
    const suave = 1 - Math.pow(1 - t, 3)
    progreso.value = inicio + (destino - inicio) * suave
    if (paso >= pasos) {
      progreso.value = destino
      marcado.value = true
      return
    }
    progressTimer = setTimeout(avanzar, 50)
  }
  progressTimer = setTimeout(avanzar, 50)
}

const sync = () => {
  stop()
  if (reduced.value) {
    texto.value = frases[0]
    avanzarProgreso()
    return
  }
  if (!visible.value) return
  started.value = true
  typeTimer = setTimeout(escribir, 900)
  avanzarProgreso()
}

const esValido = (v: unknown): v is ProgresoProyecto => {
  if (!v || typeof v !== 'object') return false
  const d = v as Record<string, unknown>
  return (
    Number.isInteger(d.porcentaje) &&
    Number.isInteger(d.hechos) &&
    Number.isInteger(d.total) &&
    (d.total as number) > 0 &&
    (d.hechos as number) >= 0 &&
    (d.hechos as number) <= (d.total as number) &&
    (d.porcentaje as number) === Math.round(((d.hechos as number) / (d.total as number)) * 100)
  )
}

const cargarProgreso = async () => {
  try {
    fetchTimer = setTimeout(() => controller.abort(), 6000)
    const response = await fetch('/.netlify/functions/progreso', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) return
    const value: unknown = await response.json()
    if (!esValido(value)) return
    datos.value = { porcentaje: value.porcentaje, hechos: value.hechos, total: value.total }
    avanzarProgreso()
  } catch {
    // Se conserva el valor de respaldo.
  } finally {
    clearTimeout(fetchTimer)
  }
}

onMounted(() => {
  sync()
  void cargarProgreso()
  if (typeof IntersectionObserver === 'undefined') {
    visible.value = true
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      visible.value = Boolean(entry?.isIntersecting)
    },
    { threshold: 0.2 },
  )
  if (root.value) observer.observe(root.value)
})

watch([visible, reduced], (_, before) => {
  if (!reduced.value && before[1]) {
    texto.value = ''
    frase = 0
    borrando = false
  }
  sync()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  controller.abort()
  clearTimeout(fetchTimer)
  stop()
})
</script>

<template>
  <div
    ref="root"
    data-cursor="card"
    class="proyecto-clasificado flex h-full w-full flex-col gap-2.5 rounded-2xl border bg-surface p-3"
    :class="[
      active ? 'border-accent/40' : 'border-line',
      { 'is-started': started, 'is-paused': !visible, 'is-static': reduced },
    ]"
    role="group"
    aria-label="Proyecto en construcción, próximamente"
  >
    <div class="min-h-0 flex-1 overflow-hidden rounded-[10px] border border-line" aria-hidden="true">
      <svg class="h-full w-full" viewBox="0 0 214 126" preserveAspectRatio="xMidYMid meet" fill="none">
        <rect class="bloque" x="1" y="1" width="212" height="124" rx="8" />
        <g class="trazos" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
          <path pathLength="1" d="M1 24H213" />
          <circle pathLength="1" cx="12" cy="12" r="2.5" />
          <circle pathLength="1" cx="22" cy="12" r="2.5" />
          <circle pathLength="1" cx="32" cy="12" r="2.5" />
          <rect class="bloque-svg" pathLength="1" x="12" y="35" width="88" height="79" rx="5" />
          <path pathLength="1" d="M22 101L43 77L57 91L72 66L91 101Z" />
          <circle pathLength="1" cx="39" cy="53" r="6" />
          <rect class="bloque-svg" pathLength="1" x="111" y="35" width="91" height="23" rx="4" />
          <rect class="bloque-svg" pathLength="1" x="111" y="66" width="91" height="48" rx="4" />
          <path pathLength="1" d="M121 81H188M121 93H173" />
        </g>
      </svg>
    </div>

    <div class="flex flex-col gap-1.5 px-1" aria-hidden="true">
      <span class="skeleton h-3 w-3/4" />
      <span class="skeleton h-2 w-full" />
      <span class="skeleton h-2 w-2/3" />
      <div class="mt-1 flex gap-1.5">
        <span class="skeleton h-3.5 w-10 !rounded-full" />
        <span class="skeleton h-3.5 w-12 !rounded-full" />
        <span class="skeleton h-3.5 w-9 !rounded-full" />
      </div>
    </div>

    <div class="px-1 pb-1" aria-hidden="true">
      <p class="escritura font-display text-[13px] font-medium leading-5 text-ink">
        <span>{{ texto }}</span><span class="cursor" />
      </p>
      <div class="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div class="h-full rounded-full bg-accent/70" :style="{ width: progreso + '%' }" />
      </div>
      <div class="mt-1.5 flex h-4 items-center justify-between font-mono text-[10px] text-muted">
        <span class="flex items-center gap-1.5 whitespace-nowrap tabular-nums">
          <svg class="casilla" :class="{ 'is-marcada': marcado }" width="12" height="12" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" stroke-width="1.4" />
            <path pathLength="1" d="M4 8.2L6.7 10.8L12 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ datos.hechos }} de {{ datos.total }}
        </span>
        <span>Próximamente</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.proyecto-clasificado {
  transition:
    border-color 0.25s ease,
    transform 0.25s ease;
}
@media (hover: hover) {
  .proyecto-clasificado:hover {
    border-color: rgb(var(--accent) / 0.45);
    transform: translateY(-2px);
  }
}
.trazos {
  color: rgb(236 234 230 / 0.32);
}
.trazos > * {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}
.is-started .trazos > * {
  animation: dibujar 1.2s ease forwards;
}
.trazos > :nth-child(n + 5) { animation-delay: 0.25s; }
.trazos > :nth-child(n + 6) { animation-delay: 0.45s; }
.trazos > :nth-child(n + 8) { animation-delay: 0.65s; }

.bloque,
.bloque-svg {
  fill: rgb(236 234 230 / 0.05);
  opacity: 0;
}
.is-started .bloque,
.is-started .bloque-svg,
.is-started .skeleton {
  animation-name: aparecer;
  animation-duration: 0.7s;
  animation-delay: 1.3s;
  animation-fill-mode: forwards;
}
.skeleton {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 4px;
  background: rgb(236 234 230 / 0.08);
  opacity: 0;
}
.is-started .skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgb(236 234 230 / 0.12), transparent);
  transform: translateX(-100%);
  animation: shimmer 2.4s ease-in-out 1.8s infinite;
}
.escritura {
  white-space: nowrap;
  height: 20px;
}
.cursor {
  display: inline-block;
  width: 1px;
  height: 12px;
  margin-left: 2px;
  vertical-align: -1px;
  background: rgb(var(--accent) / 0.8);
  animation: parpadeo 1s steps(2, start) infinite;
}
.is-paused *,
.is-paused *::after {
  animation-play-state: paused !important;
}
.casilla {
  color: rgb(var(--accent) / 0.85);
  transition: transform 0.3s ease;
}
.casilla path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 0.45s ease;
}
.casilla.is-marcada {
  animation: marcar 0.5s ease;
}
.casilla.is-marcada path {
  stroke-dashoffset: 0;
}
@keyframes marcar {
  50% { transform: scale(1.18); }
}
@keyframes dibujar {
  to { stroke-dashoffset: 0; }
}
@keyframes aparecer {
  to { opacity: 1; }
}
@keyframes shimmer {
  to { transform: translateX(100%); }
}
@keyframes parpadeo {
  50% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .proyecto-clasificado,
  .proyecto-clasificado:hover {
    transform: none;
    transition: none;
  }
  .proyecto-clasificado *,
  .proyecto-clasificado *::after {
    animation: none !important;
    transition: none !important;
  }
  .trazos > * {
    stroke-dashoffset: 0;
  }
  .bloque,
  .bloque-svg,
  .skeleton {
    opacity: 1;
  }
  .skeleton::after,
  .cursor {
    display: none;
  }
}
</style>
