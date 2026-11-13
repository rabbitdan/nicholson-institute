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
    defineField({name: 'caption', type: 'string', validation: (rule) => rule.max(80)}),
    defineField({
      name: 'captionPosition',
      title: 'Caption position',
      type: 'string',
      options: {
        list: [
          {title: 'Top left', value: 'top-left'},
          {title: 'Top right', value: 'top-right'},
          {title: 'Bottom left', value: 'bottom-left'},
          {title: 'Bottom right', value: 'bottom-right'},
        ],
        layout: 'radio',
      },
      initialValue: 'bottom-left',
      hidden: ({parent}) => !parent?.caption,
    }),
  ],
  preview: {
    select: {title: 'caption', alt: 'image.alt', media: 'image'},
    prepare: ({title, alt, media}) => ({
      title: title || alt || 'Full width image',
      subtitle: 'Full width image',
      media,
    }),
  },
})
