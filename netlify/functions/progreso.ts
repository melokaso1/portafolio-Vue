const CACHE = 'public, max-age=3600, s-maxage=3600'

const unavailable = () =>
  new Response(null, {
    status: 503,
    headers: { 'Cache-Control': 'no-store' },
  })

export default async function handler(): Promise<Response> {
  try {
    const token = process.env.UNDERAID_GH_TOKEN?.trim()
    const owner = process.env.UNDERAID_GH_OWNER?.trim()
    const repo = process.env.UNDERAID_GH_REPO?.trim()
    const issue = process.env.UNDERAID_CHECKLIST_ISSUE?.trim()

    if (!token || !owner || !repo || !issue || !/^[1-9]\d*$/.test(issue)) {
      return unavailable()
    }

    const url =
      'https://api.github.com/repos/' +
      encodeURIComponent(owner) +
      '/' +
      encodeURIComponent(repo) +
      '/issues/' +
      issue

    const response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + token,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'portfolio-progress',
      },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return unavailable()

    const data = (await response.json()) as { body?: unknown }
    if (!data || typeof data.body !== 'string') return unavailable()

    const items = [...data.body.matchAll(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+\[([ xX])\][ \t]+\S.*$/gm)]
    const total = items.length
    if (total === 0) return unavailable()

    const hechos = items.filter((item) => item[1] === 'x' || item[1] === 'X').length
    const porcentaje = Math.round((hechos / total) * 100)

    return new Response(JSON.stringify({ porcentaje, hechos, total }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': CACHE,
      },
    })
  } catch {
    return unavailable()
  }
}
