import React from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const PendingCommentsBadge: React.FC = async () => {
  const payload = await getPayload({ config: configPromise })
  const { totalDocs: pending } = await payload.count({
    collection: 'comments',
    where: { approved: { equals: false } },
  })

  if (pending === 0) return null

  return (
    <a
      href="/admin/collections/comments?where[and][0][approved][equals]=false"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        margin: '4px 20px',
        padding: '8px 10px',
        borderRadius: 'var(--style-radius-s, 6px)',
        background: 'var(--theme-warning-100)',
        color: 'var(--theme-warning-800)',
        fontSize: 13,
        fontWeight: 600,
        textDecoration: 'none',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 18,
          height: 18,
          borderRadius: 999,
          background: 'var(--theme-warning-600)',
          color: '#fff',
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        {pending}
      </span>
      comment{pending === 1 ? '' : 's'} awaiting approval
    </a>
  )
}
