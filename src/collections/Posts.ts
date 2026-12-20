import type { CollectionConfig } from 'payload'

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'publishedAt', 'updatedAt'],
    livePreview: {
      url: ({ data }) => {
        const siteURL = process.env.SITE_URL || 'https://namuste.com'
        const secret = process.env.PREVIEW_SECRET
        if (!data?.slug || !secret) return null
        return `${siteURL}/blog/${data.slug}?preview=true&secret=${secret}`
      },
    },
    preview: (data, { req }) => {
      const siteURL = process.env.SITE_URL || 'https://namuste.com'
      const secret = process.env.PREVIEW_SECRET
      if (!data?.slug || !secret) return null
      return `${siteURL}/blog/${data.slug}?preview=true&secret=${secret}`
    },
  },
  versions: {
    drafts: {
      autosave: { interval: 2000 },
    },
  },
  access: {
    // Logged-in editors see everything (drafts included).
    // namuste-site's preview route presents the shared PREVIEW_SECRET to read a
    // draft server-to-server, without a real login. The public API never sees it
    // unless it's published.
    read: ({ req }) => {
      if (req.user) return true
      const previewSecret = process.env.PREVIEW_SECRET
      if (previewSecret && req.headers.get('x-preview-secret') === previewSecret) {
        return true
      }
      return {
        _status: {
          equals: 'published',
        },
      }
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Auto-filled from the title. Edit if you want a custom URL.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (value) return slugify(value)
            if (data?.title) return slugify(data.title)
            return value
          },
        ],
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
      hooks: {
        beforeChange: [
          ({ value, siblingData }) => {
            if (value) return value
            if (siblingData?._status === 'published') return new Date().toISOString()
            return value
          },
        ],
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
      },
      defaultValue: ({ user }) => user?.id,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              admin: {
                description: 'Short summary shown on the blog listing page and in link previews.',
              },
            },
            {
              type: 'ui',
              name: 'aiAssist',
              admin: {
                components: {
                  Field: '/components/GenerateWithAI#GenerateWithAI',
                },
              },
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
            },
          ],
        },
        {
          label: 'Media',
          fields: [
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Shown on the blog listing page, the post header, and link previews.',
              },
            },
          ],
        },
      ],
    },
  ],
}
