import {defineArrayMember, defineField, defineType} from 'sanity'
import {altTextField, cornerOptions} from '../fields'

// Large image with a square text box. When it is the first block, the box also holds the page title.
export const pageHero = defineType({
  name: 'pageHero',
  title: 'Page hero',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      fields: [altTextField],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heading',
      description: 'As the first block on a page, this appears under the page title.',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(400),
    }),
    // An array of at most one, so the link is truly optional: an object field would be
    // pre-filled with its link type and then ask for a label.
    defineField({
      name: 'link',
      title: 'Link (optional)',
      type: 'array',
      of: [defineArrayMember({type: 'ctaButton'})],
      validation: (rule) => rule.max(1),
    }),
    defineField({
      name: 'position',
      title: 'Text box position',
      type: 'string',
      options: {list: cornerOptions, layout: 'radio'},
      initialValue: 'bottom-left',
    }),
  ],
  preview: {
    select: {title: 'heading', alt: 'image.alt', media: 'image'},
    prepare: ({title, alt, media}) => ({title: title || alt || 'Page hero', subtitle: 'Page hero', media}),
  },
})
