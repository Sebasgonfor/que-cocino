'use client'

import { useEffect, useState } from 'react'

// Temporary walking-skeleton page: proves the front reaches the API over HTTP.
export default function Home() {
  const [ingredientes, setIngredientes] = useState<string[] | null>(null)

  useEffect(() => {
    fetch('/api/ingredientes').then(r => r.json()).then(setIngredientes).catch(() => setIngredientes([]))
  }, [])

  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1>¿Qué cocino?</h1>
      {ingredientes === null ? <p>Cargando ingredientes…</p> : (
        <ul>{ingredientes.map(n => <li key={n}>{n}</li>)}</ul>
      )}
    </main>
  )
}
