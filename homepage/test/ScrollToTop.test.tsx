import { describe, it, expect, mock, beforeEach, afterEach } from 'bun:test'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { ScrollToTop } from '../src/components/ui/ScrollToTop'

describe('ScrollToTop', () => {
  const originalScrollTo = window.scrollTo
  const win = window as unknown as { scrollTo: typeof window.scrollTo; pageYOffset: number }

  beforeEach(() => {
    win.scrollTo = mock(() => {}) as unknown as typeof window.scrollTo
  })

  afterEach(() => {
    window.scrollTo = originalScrollTo
    win.pageYOffset = 0
  })

  it('is initially hidden', () => {
    render(<ScrollToTop />)
    const button = screen.queryByRole('button', { name: /scroll to top/i })
    expect(button).not.toBeInTheDocument()
  })

  it('becomes visible after scrolling down', async () => {
    render(<ScrollToTop />)

    // Mock scroll event
    act(() => {
      win.pageYOffset = 400
      window.dispatchEvent(new Event('scroll'))
    })

    const button = await screen.findByRole('button', { name: /scroll to top/i })
    expect(button).toBeInTheDocument()
  })

  it('scrolls to top when clicked', async () => {
    render(<ScrollToTop />)

    act(() => {
      win.pageYOffset = 400
      window.dispatchEvent(new Event('scroll'))
    })

    const button = await screen.findByRole('button', { name: /scroll to top/i })
    fireEvent.click(button)

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    })
  })
})
