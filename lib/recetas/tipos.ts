export type Categoria = 'desayuno' | 'almuerzo' | 'cena' | 'postre' | 'snack'

export type Ingrediente = { nombre: string; cantidad: string; opcional?: boolean }

export type Receta = {
  id: string
  nombre: string
  descripcion: string
  categoria: Categoria
  tiempo: number
  porciones: number
  dificultad: 'facil' | 'media'
  imagen: string | null
  ingredientes: Ingrediente[]
  pasos: string[]
}
