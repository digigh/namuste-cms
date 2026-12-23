import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const CSV_COLUMNS = [
  'submittedAt',
  'source',
  'status',
  'fullName',
  'email',
  'phone',
  'company',
  'industry',
  'message',
  'pageUrl',
  'userAgent',
  'ip',
] as const

const escapeCsvCell = (value: unknown): string => {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { docs } = await payload.find({
    collection: 'leads_captured',
    limit: 0,
    sort: '-submittedAt',
  })

  const rows = [
    CSV_COLUMNS.join(','),
    ...docs.map((doc) =>
      CSV_COLUMNS.map((col) => escapeCsvCell((doc as unknown as Record<string, unknown>)[col])).join(','),
    ),
  ]

  return new NextResponse(rows.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="namuste-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })
}
