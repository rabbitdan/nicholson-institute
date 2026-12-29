import {defineField, type SlugIsUniqueValidator} from 'sanity'

// Fields shared by several document types.

// Written by @sanity/document-internationalization. Not edited by hand.
export const languageField = defineField({
  name: 'language',
  type: 'string',
  readOnly: true,
  hidden: true,
})

// Stores generic, museum or library. Colours live in the frontend only.
export const sectorField = defineField({
  name: 'sector',
  type: 'string',
  options: {
    list: [
      {title: 'Generic', value: 'generic'},
      {title: 'Museum / Art Gallery', value: 'museum'},
      {title: 'Library', value: 'library'},
    ],
    layout: 'radio',
  },
  initialValue: 'generic',
  validation: (rule) => rule.required(),
})

export const altTextField = defineField({
  name: 'alt',
  title: 'Alt text',
  description: 'Describe the image for people who cannot see it.',
  type: 'string',
  validation: (rule) => rule.required(),
})

// The same slug is used in every language, so uniqueness is checked within one language.
const isUniqueInLanguage: SlugIsUniqueValidator = async (slug, context) => {
  const {document, getClient} = context
  if (!document) return true
  const client = getClient({apiVersion: '2025-02-19'})
  const id = document._id.replace(/^drafts\./, '')
  const params = {
    draft: `drafts.${id}`,
    published: id,
    type: document._type,
    language: document.language ?? null,
    slug,
  }
  const query = `!defined(*[_type == $type && !(_id in [$draft, $published]) && slug.current == $slug && language == $language][0]._id)`
  return client.fetch(query, params)
}

export const slugField = defineField({
  name: 'slug',
  type: 'slug',
  options: {source: 'title', isUnique: isUniqueInLanguage},
  validation: (rule) => rule.required(),
})

export const imageField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: {hotspot: true},
    fields: [altTextField],
  })

export const hasHeading2 = (block: Record<string, any>) =>
  Boolean(
    block.body?.some(
      (b: {style?: string; listItem?: string; children?: {text?: string}[]}) =>
        b.style === 'h2' && !b.listItem && b.children?.some((span) => span.text?.trim()),
    ),
  )

// Whether a block is in the page's "On this page" list, and what it is called there. The label is
// required only when there is nothing else to call it: `hasFallback` says whether there is a heading.
// `onByDefault` also covers blocks saved without a setting; PageView.astro applies the same defaults.
export const onThisPageFields = (
  hasFallback: (block: Record<string, any>) => boolean,
  onByDefault = true,
) => {
  const isOff = (block: Record<string, any>) => !(block.showInOnThisPage ?? onByDefault)
  return [
    defineField({
      name: 'showInOnThisPage',
      title: 'Show in On this page',
      type: 'boolean',
      initialValue: onByDefault,
    }),
    defineField({
      name: 'sectionLabel',
      title: 'On this page label',
      description: 'Leave empty to use the heading. Required if the block has no heading.',
      type: 'string',
      hidden: ({parent}) => isOff(parent ?? {}),
      validation: (rule) =>
        rule.custom((value, context) => {
          const block = context.parent as Record<string, any>
          // The list sits below the first block, so that block is never in it.
          const content = context.document?.content as {_key: string}[] | undefined
          if (value?.trim() || isOff(block) || content?.[0]?._key === block._key) return true
          return hasFallback(block) || 'Required: this block has no heading'
        }),
    }),
  ]
}

// The corner of an image that a caption or text box sits in.
export const cornerOptions = [
  {title: 'Top left', value: 'top-left'},
  {title: 'Top right', value: 'top-right'},
  {title: 'Bottom left', value: 'bottom-left'},
  {title: 'Bottom right', value: 'bottom-right'},
]
