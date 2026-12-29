import {defineArrayMember, defineField, defineType} from 'sanity'
import {hasHeading2, onThisPageFields} from '../fields'

// Restricted block: headings, quote, lists, bold, italic and links. Reused by long descriptions.
export const restrictedBlock = defineArrayMember({
  type: 'block',
  styles: [
    {title: 'Normal', value: 'normal'},
    {title: 'Heading 2', value: 'h2'},
    {title: 'Heading 3', value: 'h3'},
    {title: 'Quote', value: 'blockquote'},
  ],
  lists: [
    {title: 'Bullet', value: 'bullet'},
    {title: 'Numbered', value: 'number'},
  ],
  marks: {
    decorators: [
      {title: 'Bold', value: 'strong'},
      {title: 'Italic', value: 'em'},
    ],
    annotations: [
      {
        name: 'link',
        type: 'object',
        title: 'Link',
        fields: [
          defineField({
            name: 'href',
            title: 'URL',
            type: 'url',
            validation: (rule) =>
              rule.required().uri({scheme: ['http', 'https', 'mailto', 'tel']}),
          }),
        ],
      },
    ],
  },
})

export const richText = defineType({
  name: 'richText',
  title: 'Rich text',
  type: 'object',
  fields: [
    ...onThisPageFields(hasHeading2),
    defineField({
      name: 'body',
      type: 'array',
      of: [restrictedBlock],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {blocks: 'body'},
    prepare({blocks}) {
      const first = (blocks ?? []).find((block: {_type: string}) => block._type === 'block')
      const text = first?.children?.map((child: {text: string}) => child.text).join('') ?? ''
      return {title: text || 'Rich text', subtitle: 'Rich text'}
    },
  },
})
