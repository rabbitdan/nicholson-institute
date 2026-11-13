import {defineField, defineType} from 'sanity'
import {altTextField} from '../fields'

export const fullWidthImageBlock = defineType({
  name: 'fullWidthImageBlock',
  title: 'Full width image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      fields: [altTextField],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {alt: 'image.alt', media: 'image'},
    prepare: ({alt, media}) => ({title: alt || 'Full width image', subtitle: 'Full width image', media}),
  },
})
