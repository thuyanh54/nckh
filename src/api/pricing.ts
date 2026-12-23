export interface Recommendation {
  id: string
  price: number
  discount: number
  order_qty: number
  elasticity: number
  expected_demand: number
  window_days: number
}

export async function fetchRecommendations(): Promise<Record<string, Recommendation>> {
  const history = await (await fetch('/demo_history.json')).json()
  const res = await fetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(history),
  })
  if (!res.ok) throw new Error(`Pricing API ${res.status}`)
  const list: Recommendation[] = await res.json()
  return Object.fromEntries(list.map((r) => [r.id, r]))
}
