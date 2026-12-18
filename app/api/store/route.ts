import { combine, markets, P, Item } from '../../catalog'
export async function POST(request: Request) {
  const bad = () =>
    Response.json(
      { error: 'Check your selections and try again.' },
      { status: 400 },
    )
  try {
    const { action, lines, email, consent, market } =
      (await request.json()) as {
        action: string
        lines: Item[]
        email: string
        consent: boolean
        market: number
      }
    const url = process.env.CENTE_COMMERCE_URL
    if (action === 'newsletter') {
      if (
        consent !== true ||
        typeof email !== 'string' ||
        email.length > 254 ||
        !/^\S+@\S+\.\S+$/.test(email)
      )
        return bad()
    } else if (action === 'checkout') {
      if (
        !Array.isArray(lines) ||
        !lines.length ||
        lines.length > 150 ||
        !Number.isInteger(market) ||
        !markets[market]
      )
        return bad()
      const items = combine(lines)
      if (!items) return bad()
      if (!url)
        return Response.json({
          demo: true,
          subtotal: items.reduce((s, i) => s + i.q * P[i.id].price, 0),
        })
    } else return bad()
    if (!url) return Response.json({ demo: true })
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.CENTE_COMMERCE_TOKEN,
      },
      body: JSON.stringify(
        action === 'newsletter'
          ? { action, email, consent }
          : { action, lines, market },
      ),
    })
    if (!r.ok) return bad()
    const data = (await r.json()) as { subscribed: boolean; url: string }
    if (action === 'newsletter' && data.subscribed === true)
      return Response.json({ subscribed: true })
    if (action === 'checkout' && new URL(data.url).protocol === 'https:')
      return Response.json({ url: data.url })
    return bad()
  } catch {
    return bad()
  }
}
