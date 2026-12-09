import type { VercelRequest, VercelResponse } from '@vercel/node'
import { put, get, list } from '@vercel/blob'

type Role = 'manager' | 'director'

function roleFor(pin: string | undefined): Role | null {
  if (!pin) return null
  if (process.env.DIRECTOR_PIN && pin === process.env.DIRECTOR_PIN) return 'director'
  if (process.env.MANAGER_PIN && pin === process.env.MANAGER_PIN) return 'manager'
  return null
}

const KEY_RE = /^[a-z]+(\/[A-Za-z0-9-]+)*$/
const PREFIX_RE = /^[a-z]+\/[A-Za-z0-9-]*$/

async function readKey(pathname: string) {
  const r = await get(pathname, { access: 'private', useCache: false })
  if (!r || !r.stream) return null
  const text = await new Response(r.stream).text()
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.query.op === 'health') {
    try {
      const stamp = new Date().toISOString()
      await put('health/ping.json', JSON.stringify({ stamp }), { access: 'private', allowOverwrite: true, contentType: 'application/json', addRandomSuffix: false })
      const back = await readKey('health/ping.json')
      return res.json({ storage: back?.stamp === stamp ? 'ok' : 'mismatch', pins: !!process.env.MANAGER_PIN && !!process.env.DIRECTOR_PIN })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ storage: 'error' })
    }
  }
  const role = roleFor(req.headers['x-pin'] as string | undefined)
  if (!role) return res.status(401).json({ error: 'PIN noto‘g‘ri' })

  try {
    if (req.query.op === 'login') return res.json({ role })

    const key = typeof req.query.key === 'string' ? req.query.key : ''
    const prefix = typeof req.query.prefix === 'string' ? req.query.prefix : ''

    if (req.method === 'GET' && key) {
      if (!KEY_RE.test(key)) return res.status(400).json({ error: 'bad key' })
      return res.json({ value: await readKey(`data/${key}.json`) })
    }

    if (req.method === 'GET' && prefix) {
      if (!PREFIX_RE.test(prefix)) return res.status(400).json({ error: 'bad prefix' })
      const blobs: { pathname: string }[] = []
      let cursor: string | undefined
      do {
        const page = await list({ prefix: `data/${prefix}`, cursor, limit: 1000 })
        blobs.push(...page.blobs)
        cursor = page.hasMore ? page.cursor : undefined
      } while (cursor)
      const entries = await Promise.all(
        blobs.map(async (b) => [b.pathname.slice(5, -5), await readKey(b.pathname)] as const)
      )
      return res.json({ items: Object.fromEntries(entries) })
    }

    if (req.method === 'PUT' && key) {
      if (!KEY_RE.test(key)) return res.status(400).json({ error: 'bad key' })
      if (key === 'config' && role !== 'director')
        return res.status(403).json({ error: 'Faqat direktor o‘zgartira oladi' })
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
      const json = JSON.stringify(body?.value ?? null)
      if (json.length > 2_000_000) return res.status(413).json({ error: 'too large' })
      await put(`data/${key}.json`, json, {
        access: 'private',
        allowOverwrite: true,
        contentType: 'application/json',
        addRandomSuffix: false,
      })
      return res.json({ ok: true })
    }

    return res.status(400).json({ error: 'bad request' })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Server xatosi' })
  }
}
