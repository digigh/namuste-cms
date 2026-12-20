import React from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const statStyle: React.CSSProperties = {
  background: 'var(--theme-elevation-50)',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 'var(--style-radius-m, 10px)',
  padding: '18px 20px',
  flex: '1 1 160px',
}

const cardLinkStyle: React.CSSProperties = {
  display: 'block',
  padding: '12px 16px',
  borderRadius: 'var(--style-radius-s, 6px)',
  border: '1px solid var(--theme-elevation-150)',
  textDecoration: 'none',
  color: 'var(--theme-text)',
  fontSize: 14,
}

function formatRelative(iso?: string) {
  if (!iso) return ''
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export const DashboardOverview: React.FC = async () => {
  const payload = await getPayload({ config: configPromise })

  const [{ totalDocs: totalPosts }, { totalDocs: publishedPosts }, { totalDocs: pendingComments }, recent] =
    await Promise.all([
      payload.count({ collection: 'posts' }),
      payload.count({ collection: 'posts', where: { _status: { equals: 'published' } } }),
      payload.count({ collection: 'comments', where: { approved: { equals: false } } }),
      payload.find({
        collection: 'posts',
        sort: '-updatedAt',
        limit: 5,
        depth: 0,
      }),
    ])

  const draftPosts = totalPosts - publishedPosts

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
        <div style={statStyle}>
          <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)', marginBottom: 6 }}>
            Total posts
          </div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{totalPosts}</div>
        </div>
        <div style={statStyle}>
          <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)', marginBottom: 6 }}>
            Published
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--theme-success-500)' }}>
            {publishedPosts}
          </div>
        </div>
        <div style={statStyle}>
          <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)', marginBottom: 6 }}>
            Drafts
          </div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{draftPosts}</div>
        </div>
        <div style={statStyle}>
          <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)', marginBottom: 6 }}>
            Comments awaiting approval
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: pendingComments > 0 ? 'var(--theme-warning-600)' : 'inherit',
            }}
          >
            {pendingComments}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <a href="/admin/collections/posts/create" style={{ ...cardLinkStyle, fontWeight: 600 }}>
          + New post
        </a>
        <a
          href="/admin/collections/comments?where[and][0][approved][equals]=false"
          style={cardLinkStyle}
        >
          Moderate comments{pendingComments > 0 ? ` (${pendingComments})` : ''}
        </a>
        <a href="/admin/collections/tags" style={cardLinkStyle}>
          Manage tags
        </a>
      </div>

      {recent.docs.length > 0 && (
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--theme-elevation-500)',
              marginBottom: 10,
            }}
          >
            Recently edited
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recent.docs.map((post) => (
              <a
                key={post.id}
                href={`/admin/collections/posts/${post.id}`}
                style={{
                  ...cardLinkStyle,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{post.title || 'Untitled'}</span>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                      color:
                        post._status === 'published'
                          ? 'var(--theme-success-500)'
                          : 'var(--theme-elevation-500)',
                    }}
                  >
                    {post._status}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--theme-elevation-400)' }}>
                    {formatRelative(typeof post.updatedAt === 'string' ? post.updatedAt : undefined)}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
