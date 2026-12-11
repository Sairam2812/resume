import { CheckCircle2, ExternalLink, KeyRound, Link2, ShieldAlert } from 'lucide-react';
import { Card, EmptyState, ErrorNotice, PageHeader, Spinner } from '@/components/ui';
import type { AppData } from '@/hooks/useAppData';

export function JobSources({ data }: { data: AppData }) {
  if (data.loading) return <Spinner label="Loading source status..." />;
  if (data.error) return <ErrorNotice message={data.error} />;

  return <>
    <PageHeader title="Job Sources" subtitle="Connection status is reported honestly. No portal login, CAPTCHA, or restricted scraping is bypassed." />
    <Card className="mb-6 border-amber-200 bg-amber-50 p-5"><div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-700" /><div><p className="font-medium text-amber-900">Live job discovery is not connected yet</p><p className="mt-1 text-sm leading-relaxed text-amber-800">The current listings are clearly labelled samples. You can open an official portal manually, but this app does not claim to retrieve or email real vacancies until an authorized connection is configured and tested.</p></div></div></Card>
    {data.sources.length === 0 ? <EmptyState icon={<Link2 className="h-8 w-8" />} title="No source status available" /> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{data.sources.map((source) => <Card key={source.slug} className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-900">{source.name}</h2><p className="mt-1 text-sm text-slate-500">{source.connection_type}</p></div><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${source.is_connected ? 'bg-emerald-100 text-emerald-700' : source.status.includes('credentials') ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{source.is_connected ? <CheckCircle2 className="h-3.5 w-3.5" /> : source.status.includes('credentials') ? <KeyRound className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}{source.status}</span></div><p className="mt-4 text-sm leading-relaxed text-slate-600">{source.description}</p>{source.search_url && <a href={source.search_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">Open official site <ExternalLink className="h-3.5 w-3.5" /></a>}</Card>)}</div>}
  </>;
}
