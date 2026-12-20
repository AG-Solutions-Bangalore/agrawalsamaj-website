import { useState } from 'react'
import { Database, Download, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { ApiError } from '@/lib/http-client'
import { downloadCrmReport } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'

type ReportKind = 'summary' | 'full'

const REPORTS: Array<{
  kind: ReportKind
  title: string
  description: string
  fileName: string
  action: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  {
    kind: 'summary',
    title: 'Summary Report',
    description:
      'A high-level summary of all registered members, including basic member counts and status.',
    fileName: 'summary.csv',
    action: 'Download Summary CSV',
    icon: FileText,
  },
  {
    kind: 'full',
    title: 'Full Data Export',
    description:
      'Export the complete membership database with all profile fields and family details.',
    fileName: 'full_report.csv',
    action: 'Download Full CSV',
    icon: Database,
  },
]

export function ReportsPage() {
  const [busy, setBusy] = useState<ReportKind | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleDownload(kind: ReportKind, fileName: string) {
    setBusy(kind)
    setError(null)
    setSuccess(null)
    try {
      await downloadCrmReport(kind, fileName)
      setSuccess(`${fileName} downloaded successfully`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to download the report')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <CrmPageHeader
        title="Reports & Downloads"
        description="Export member data and summaries in CSV format."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      ) : null}
      {success ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          {success}
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        {REPORTS.map((report) => {
          const Icon = report.icon
          const loading = busy === report.kind
          return (
            <section
              key={report.kind}
              className="flex flex-col rounded-3xl border border-black/[0.06] bg-white p-5 shadow-soft sm:p-6"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-800">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-stone-900">
                {report.title}
              </h2>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-stone-600">
                {report.description}
              </p>
              <Button
                onClick={() => handleDownload(report.kind, report.fileName)}
                disabled={busy !== null}
                className="mt-5 w-full"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Download className="size-4" />
                )}
                {loading ? 'Downloading...' : report.action}
              </Button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
