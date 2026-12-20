import type { CollectionConfig } from 'payload'

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'post', 'approved', 'createdAt'],
  },
  access: {
    // Public visitors may only ever read approved comments.
    read: ({ req }) => {
      if (req.user) return true
      return {
        approved: {
          equals: true,
        },
      }
    },
    // Anyone can submit a comment (it lands unapproved).
    create: () => true,
    // Only logged-in admins/editors can approve, edit or delete comments.
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'post',
      type: 'relationship',
      relationTo: 'posts',
      required: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      access: {
        // Never expose commenter emails over the public API.
        read: ({ req }) => Boolean(req.user),
      },
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Only approved comments are visible on the public blog.',
      },
      access: {
        // A visitor submitting a comment can never set this themselves.
        update: ({ req }) => Boolean(req.user),
      },
      hooks: {
        beforeChange: [
          ({ req, value }) => {
            if (!req.user) return false
            return value
          },
        ],
      },
    },
  ],
}
