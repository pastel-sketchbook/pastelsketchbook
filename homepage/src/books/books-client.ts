/**
 * Browser HTTP client for loading `/books.json`.
 */

import type { BooksData } from './book-index'

export async function fetchBooks(): Promise<BooksData> {
  const res = await fetch('/books.json')
  if (!res.ok) throw new Error(`Failed to load books: ${res.status}`)
  return res.json()
}
