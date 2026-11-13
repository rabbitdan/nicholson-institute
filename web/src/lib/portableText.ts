import type { CollectionItem } from '../../sanity.types'

// Minimal renderer for the restricted rich text in the schema (richText.ts):
// normal, h2, h3, blockquote, bullet and numbered lists, bold, italic and link annotations. No dependency needed.
type Blocks = CollectionItem['longDescription']
type Block = NonNullable<Blocks>[number]

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderChildren(block: Block) {
  return (block.children ?? [])
    .map((span) => {
      let html = escapeHtml(span.text ?? '')
      for (const mark of span.marks ?? []) {
        if (mark === 'strong' || mark === 'em') {
          html = `<${mark}>${html}</${mark}>`
          continue
        }
        const def = block.markDefs?.find((d) => d._key === mark)
        if (def?.href) html = `<a href="${escapeHtml(def.href)}">${html}</a>`
      }
      return html
    })
    .join('')
}

function plainText(block: Block) {
  return (block.children ?? []).map((span) => span.text ?? '').join('')
}

// Heading 2s get ids section-1, section-2... in order, so they can be linked to. Numbered, not made
// from the text, because a slug of Japanese text would be empty. Same ids in every language.
export function getSections(blocks: Blocks | undefined | null) {
  const sections: { id: string; text: string }[] = []
  let count = 0
  for (const block of blocks ?? []) {
    if (block.style !== 'h2' || block.listItem) continue
    count++
    const text = plainText(block).trim()
    if (text) sections.push({ id: `section-${count}`, text })
  }
  return sections
}

export function portableTextToHtml(blocks: Blocks | undefined | null): string {
  let html = ''
  let openList: 'ul' | 'ol' | null = null
  let h2Count = 0

  for (const block of blocks ?? []) {
    const list = block.listItem ? (block.listItem === 'bullet' ? 'ul' : 'ol') : null

    if (openList && openList !== list) {
      html += `</${openList}>`
      openList = null
    }
    if (list) {
      if (!openList) html += `<${list}>`
      openList = list
      html += `<li>${renderChildren(block)}</li>`
      continue
    }

    const tag = ['h2', 'h3', 'blockquote'].includes(block.style ?? '') ? block.style : 'p'
    const id = tag === 'h2' ? ` id="section-${++h2Count}"` : ''
    html += `<${tag}${id}>${renderChildren(block)}</${tag}>`
  }

  if (openList) html += `</${openList}>`
  return html
}
