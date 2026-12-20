'use client'

import React, { useState } from 'react'
import { Button, useFormFields } from '@payloadcms/ui'

export const GenerateWithAI: React.FC = () => {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dispatchFields = useFormFields(([, dispatch]) => dispatch)

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Enter a topic first.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/ai/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ topic, tone }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate draft.')
      }

      dispatchFields({ type: 'UPDATE', path: 'title', value: data.title })
      dispatchFields({ type: 'UPDATE', path: 'excerpt', value: data.excerpt })
      dispatchFields({ type: 'UPDATE', path: 'content', value: data.content })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        border: '1px dashed var(--theme-elevation-200)',
        borderRadius: 6,
        padding: 16,
        marginBottom: 20,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Generate draft with AI</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input
          placeholder="Topic, e.g. 'Why clinics miss 30% of calls'"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          style={{
            flex: '1 1 260px',
            padding: '8px 10px',
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-200)',
          }}
        />
        <input
          placeholder="Tone (optional), e.g. 'friendly, confident'"
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          style={{
            flex: '1 1 200px',
            padding: '8px 10px',
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-200)',
          }}
        />
        <Button onClick={handleGenerate} disabled={loading} buttonStyle="primary">
          {loading ? 'Generating…' : 'Generate draft'}
        </Button>
      </div>
      {error && <div style={{ color: 'var(--theme-error-500)', marginBottom: 4 }}>{error}</div>}
      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Fills in the title, excerpt and body below. Always review and edit before publishing — this
        is a starting draft, not a final post.
      </div>
    </div>
  )
}
