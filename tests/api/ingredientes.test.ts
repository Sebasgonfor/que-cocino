import { describe, expect, it } from 'vitest'
import { GET } from '@/app/api/ingredientes/route'

describe('GET /api/ingredientes', () => {
  it('returns every non-basic ingredient, sorted, without duplicates', async () => {
    const res = await GET(new Request('http://localhost/api/ingredientes'))
    expect(res.status).toBe(200)
    const lista: string[] = await res.json()
    expect(lista).toContain('Huevo')
    expect(lista).not.toContain('Sal')
    expect(lista).not.toContain('Aceite')
    expect(new Set(lista).size).toBe(lista.length)
    expect([...lista].sort((a, b) => a.localeCompare(b, 'es'))).toEqual(lista)
  })

  it('filters by q using accent-insensitive matching', async () => {
    const res = await GET(new Request('http://localhost/api/ingredientes?q=TO'))
    const lista: string[] = await res.json()
    expect(lista).toContain('Tomate')
    expect(lista).toContain('Pimentón')
    expect(lista).not.toContain('Papa')
  })
})
