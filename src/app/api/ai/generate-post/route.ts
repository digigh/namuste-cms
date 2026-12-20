import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import OpenAI from 'openai'
import configPromise from '@payload-config'

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY is not configured on the server.' },
      { status: 500 },
    )
  }

  let topic: string | undefined
  let tone: string | undefined
  try {
    const body = await req.json()
    topic = typeof body.topic === 'string' ? body.topic.trim() : undefined
    tone = typeof body.tone === 'string' ? body.tone.trim() : undefined
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (!topic) {
    return NextResponse.json({ error: 'A topic is required.' }, { status: 400 })
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  let completion
  try {
    completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.1-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a skilled content writer for Namuste, an AI voice and chat receptionist platform for clinics, salons, distributors, agribusiness, FMCG and pharma businesses. Write clear, helpful, SEO-friendly blog posts. Respond with strict JSON only, no markdown fences.',
        },
        {
          role: 'user',
          content: `Write a blog post about: "${topic}".${tone ? ` Tone: ${tone}.` : ''}
Return ONLY valid JSON with this exact shape:
{
  "title": string,
  "excerpt": string (1-2 sentences, used as a preview summary),
  "paragraphs": string[] (the full body, split into plain-text paragraphs, no markdown syntax)
}`,
        },
      ],
      response_format: { type: 'json_object' },
    })
  } catch (err) {
    payload.logger.error(err, 'OpenAI generation failed')
    return NextResponse.json({ error: 'The AI request failed. Please try again.' }, { status: 502 })
  }

  const raw = completion.choices[0]?.message?.content
  if (!raw) {
    return NextResponse.json({ error: 'The model returned no content.' }, { status: 502 })
  }

  let parsed: { title?: string; excerpt?: string; paragraphs?: string[] }
  try {
    parsed = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Could not parse the generated draft.' }, { status: 502 })
  }

  const paragraphs = Array.isArray(parsed.paragraphs)
    ? parsed.paragraphs.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    : []

  const content = {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      })),
    },
  }

  return NextResponse.json({
    title: parsed.title || topic,
    excerpt: parsed.excerpt || '',
    content,
  })
}
