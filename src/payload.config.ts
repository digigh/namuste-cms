import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { Tags } from './collections/Tags'
import { Comments } from './collections/Comments'
import { LeadsCaptured } from './collections/LeadsCaptured'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// The site(s) allowed to call this CMS's public API directly from the browser
// (e.g. submitting a comment). Server-to-server reads from namuste-site don't need this.
const siteOrigins = (process.env.CORS_ORIGINS || 'https://namuste.com')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

// This CMS's own public origin (where the admin panel itself is served from).
// Without this, the admin panel's own authenticated requests to its own API get
// rejected as cross-site, since the server URL isn't automatically trusted.
const ownServerURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3100'

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' - Namusté CMS',
      icons: [{ url: '/logo-icon.png', type: 'image/png' }],
    },
    components: {
      header: ['/components/AdminBranding#AdminBranding'],
      graphics: {
        Logo: '/components/AdminLogo#AdminLogo',
        Icon: '/components/AdminIcon#AdminIcon',
      },
      beforeDashboard: ['/components/DashboardOverview#DashboardOverview'],
      afterNavLinks: ['/components/PendingCommentsBadge#PendingCommentsBadge'],
    },
  },
  collections: [Users, Media, Posts, Tags, Comments, LeadsCaptured],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: ownServerURL,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  // CORS governs which origins may call the API cross-origin at all.
  // CSRF governs which origins may present an auth cookie while doing so —
  // the CMS's own origin must always be included so the admin panel can call itself.
  cors: siteOrigins,
  csrf: [...siteOrigins, ownServerURL],
  sharp,
  plugins: [],
})
