import {defineArrayMember, defineField, defineType} from 'sanity'
import {altTextField, hasHeading2, onThisPageFields} from '../fields'
import {restrictedBlock} from './richText'

// Text and image side by side. columnWidth is "text-image" as percentages.
export const textMedia = defineType({
  name: 'textMedia',
  title: 'Text and image',
  type: 'object',
  fields: [
    ...onThisPageFields(hasHeading2),
    defineField({
      name: 'body',
      type: 'array',
      of: [defineArrayMember(restrictedBlock)],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      fields: [altTextField],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'imagePosition',
      title: 'Image position',
      description: 'Which side the image is on. On small screens it always sits below the text.',
      type: 'string',
      options: {
        list: [
          {title: 'Left', value: 'left'},
          {title: 'Right', value: 'right'},
        ],
        layout: 'radio',
      },
      initialValue: 'right',
    }),
    defineField({
      name: 'columnWidth',
      title: 'Column width',
      description: 'How much of the width the text takes, and how much the image takes.',
      type: 'string',
      options: {
        list: [
          {title: 'Text 33% / Image 67%', value: '33-67'},
          {title: 'Text 40% / Image 60%', value: '40-60'},
          {title: 'Text 50% / Image 50%', value: '50-50'},
          {title: 'Text 60% / Image 40%', value: '60-40'},
          {title: 'Text 67% / Image 33%', value: '67-33'},
        ],
      },
      initialValue: '50-50',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {blocks: 'body', media: 'image'},
    prepare({blocks, media}) {
      const first = (blocks ?? []).find((block: {_type: string}) => block._type === 'block')
      const text = first?.children?.map((child: {text: string}) => child.text).join('') ?? ''
      return {title: text || 'Text and image', subtitle: 'Text and image', media}
    },
  },
})
