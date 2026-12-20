'use client'

import React, { useState } from 'react'
import { Banner, Button, TextInput, useForm } from '@payloadcms/ui'

const SparkleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8L12 2.5z"
      fill="currentColor"
    />
    <path
      d="M19 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"
      fill="currentColor"
    />
  </svg>
)

export const GenerateWithAI: React.FC = () => {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const { getFields, replaceState } = useForm()

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Enter a topic first.')
      return
    }

    setLoading(true)
    setError(null)
    setDone(false)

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

      // The Lexical field only resyncs its internal editor when `initialValue`
      // changes (checked by identity) — updating `value` alone, even via a full
      // replaceState, is not enough to make it re-render with new content.
      const currentFields = getFields()
      replaceState({
        ...currentFields,
        title: { ...currentFields.title, value: data.title, initialValue: data.title, valid: true },
        excerpt: {
          ...currentFields.excerpt,
          value: data.excerpt,
          initialValue: data.excerpt,
          valid: true,
        },
        content: {
          ...currentFields.content,
          value: data.content,
          initialValue: data.content,
          valid: true,
        },
      })
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 'var(--style-radius-m, 6px)',
        padding: '20px 20px 16px',
        marginBottom: 24,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 14,
          color: 'var(--theme-text)',
        }}
      >
        <span style={{ color: 'var(--theme-success-500)', display: 'flex' }}>
          <SparkleIcon />
        </span>
        <span style={{ fontWeight: 600, fontSize: 14 }}>Generate draft with AI</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 16,
        }}
      >
        <TextInput
          path="aiTopic"
          label="Topic"
          placeholder="e.g. Why clinics miss 30% of calls"
          value={topic}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopic(e.target.value)}
        />
        <TextInput
          path="aiTone"
          label="Tone (optional)"
          placeholder="e.g. friendly, confident"
          value={tone}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTone(e.target.value)}
        />
      </div>

      {error && (
        <div style={{ marginBottom: 14 }}>
          <Banner type="error">{error}</Banner>
        </div>
      )}
      {done && !error && (
        <div style={{ marginBottom: 14 }}>
          <Banner type="success">
            Draft generated — review the title, excerpt and body below before publishing.
          </Banner>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button onClick={handleGenerate} disabled={loading} buttonStyle="primary" size="small">
          {loading ? 'Generating…' : 'Generate draft'}
        </Button>
        <span style={{ fontSize: 12, color: 'var(--theme-elevation-500)' }}>
          Always review and edit before publishing — this is a starting draft, not a final post.
        </span>
      </div>
    </div>
  )
}
