import type { CollectionConfig } from 'payload'

export const LeadsCaptured: CollectionConfig = {
  slug: 'leads_captured',
  labels: {
    singular: 'Lead',
    plural: 'Leads Captured',
  },
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'email', 'phone', 'industry', 'source', 'status', 'submittedAt'],
    description:
      'Every lead submitted on namuste-site (trial popup + contact/demo form), kept here as a durable backup alongside the Digicides webhook.',
    components: {
      beforeListTable: ['/components/ExportLeadsButton#ExportLeadsButton'],
    },
  },
  access: {
    // namuste-site's server-side API routes present the shared LEADS_API_SECRET to
    // write a lead here. There is no browser-facing create path, so this is never
    // exposed to a visitor directly (unlike Comments, which the browser posts to).
    create: ({ req }) => {
      const secret = process.env.LEADS_API_SECRET
      return Boolean(secret) && req.headers.get('x-leads-secret') === secret
    },
    // Only logged-in admins/editors can see, change or remove captured leads.
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'company',
      type: 'text',
      admin: {
        description: 'Practice / clinic / company name, when the form collected one.',
      },
    },
    {
      name: 'industry',
      type: 'text',
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      options: [
        { label: 'Trial Popup', value: 'trial_popup' },
        { label: 'Contact / Demo Form', value: 'contact_form' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: "e.g. draft / submitted / skipped (trial popup) or 'submitted' (contact form).",
      },
    },
    {
      name: 'message',
      type: 'textarea',
      admin: {
        description: 'Free-text notes or stated challenge, when the form collected one.',
      },
    },
    {
      name: 'pageUrl',
      type: 'text',
      admin: { position: 'sidebar' },
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: { position: 'sidebar' },
    },
    {
      name: 'ip',
      type: 'text',
      admin: { position: 'sidebar' },
    },
    {
      name: 'raw',
      type: 'json',
      admin: {
        description: 'The exact payload namuste-site sent, kept in full in case a field above needs backfilling.',
      },
    },
    {
      name: 'submittedAt',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
}
