import { describe, expect, it } from 'bun:test'
import { render } from '@testing-library/react'
import { InlineMarkdown } from '../src/components/InlineMarkdown'

describe('InlineMarkdown', () => {
  it('renders plain text unchanged', () => {
    const { container } = render(<InlineMarkdown text="Simple summary text." />)
    expect(container.textContent).toBe('Simple summary text.')
    expect(container.querySelector('strong, em, code')).toBeNull()
  })

  it('renders **bold** text as <strong>', () => {
    const { container } = render(
      <InlineMarkdown text="Built with **Bevy** and **Rust** for speed." />
    )
    const strongs = [...container.querySelectorAll('strong')].map((el) => el.textContent)
    expect(strongs).toEqual(['Bevy', 'Rust'])
    expect(container.textContent).toBe('Built with Bevy and Rust for speed.')
  })

  it('renders *italic* text as <em>', () => {
    const { container } = render(<InlineMarkdown text="Building *Into the Frames* in Rust." />)
    const em = container.querySelector('em')
    expect(em?.textContent).toBe('Into the Frames')
  })

  it('renders inline `code` and leaves markdown inside backticks literal', () => {
    const { container } = render(
      <InlineMarkdown text="Calls `ground.wgsl` and preserves `**not bold**` and `__del__`." />
    )
    const codes = [...container.querySelectorAll('code')].map((el) => el.textContent)
    expect(codes).toEqual(['ground.wgsl', '**not bold**', '__del__'])
    expect(container.querySelector('strong')).toBeNull()
  })

  it('renders nested formatting inside **bold**', () => {
    const { container } = render(<InlineMarkdown text="**Bold with *italic* and `code`**" />)
    const strong = container.querySelector('strong')
    expect(strong).not.toBeNull()
    expect(strong?.querySelector('em')?.textContent).toBe('italic')
    expect(strong?.querySelector('code')?.textContent).toBe('code')
  })

  it('leaves lone asterisks and dunder identifiers unformatted', () => {
    const { container } = render(<InlineMarkdown text="Value 2 * 3 uses __init__ cleanly." />)
    expect(container.querySelector('strong, em, code')).toBeNull()
    expect(container.textContent).toBe('Value 2 * 3 uses __init__ cleanly.')
  })
})
