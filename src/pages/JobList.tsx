import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, ExternalLink, MapPin, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Job } from '@/types';
import { PageHeader, Card, Spinner, ErrorNotice, EmptyState, SampleBadge } from '@/components/ui';
import type { AppData } from '@/hooks/useAppData';

interface Props {
  data: AppData;
  savedOnly?: boolean;
  appliedOnly?: boolean;
}

export function JobList({ data, savedOnly = false, appliedOnly = false }: Props) {
  const [search, setSearch] = useState('');
  const [busyJobId, setBusyJobId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const savedIds = useMemo(() => new Set(data.savedJobs.map((s) => s.job_id)), [data.savedJobs]);
  const appliedIds = useMemo(() => new Set(data.applications.map((a) => a.job_id)), [data.applications]);

  const jobs = useMemo(() => {
    let list = data.jobs;
    if (savedOnly) list = list.filter((j) => savedIds.has(j.id));
    if (appliedOnly) list = list.filter((j) => appliedIds.has(j.id));
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((j) =>
      [j.title, j.company, j.location, j.skills].some((f) => f.toLowerCase().includes(q))
    );
  }, [data.jobs, data.savedJobs, data.applications, savedOnly, appliedOnly, search]);

  const saveJob = async (job: Job) => {
    setBusyJobId(job.id);
    setActionError(null);
    const { error } = await supabase.from('saved_jobs').insert({ job_id: job.id });
    setBusyJobId(null);
    if (error) {
      if (error.code === '23505') return; // already saved
      setActionError(error.message);
      return;
    }
    await data.refresh();
  };

  const unsaveJob = async (job: Job) => {
    setBusyJobId(job.id);
    setActionError(null);
    const { error } = await supabase.from('saved_jobs').delete().eq('job_id', job.id);
    setBusyJobId(null);
    if (error) {
      setActionError(error.message);
      return;
    }
    await data.refresh();
  };

  const applyToJob = async (job: Job) => {
    setBusyJobId(job.id);
    setActionError(null);
    const { error } = await supabase.from('applications').upsert(
      { job_id: job.id, status: 'applied' },
      { onConflict: 'job_id' }
    );
    setBusyJobId(null);
    if (error) {
      setActionError(error.message);
      return;
    }
    await data.refresh();
  };

  const title = savedOnly ? 'Saved Jobs' : appliedOnly ? 'Applied Jobs' : 'Find Jobs';
  const subtitle = savedOnly
    ? 'Jobs you bookmarked to apply later.'
    : appliedOnly
      ? 'Track the status of every application.'
      : 'Clearly labelled sample listings. Save jobs or mark them as applied.';

  if (data.loading) return <Spinner label="Loading jobs..." />;
  if (data.error) return <ErrorNotice message={data.error} />;

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      {!appliedOnly && (
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:max-w-md"
            placeholder="Search by title, company, location, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {actionError && <div className="mb-4"><ErrorNotice message={actionError} /></div>}

      {jobs.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-8 w-8" />}
          title={savedOnly ? 'No saved jobs yet' : appliedOnly ? 'No applications yet' : 'No jobs match your search'}
          hint={
            savedOnly
              ? 'Use the bookmark icon on a job in Find Jobs to save it here.'
              : appliedOnly
                ? 'Mark a job as applied from Find Jobs or Saved Jobs.'
                : 'Try a different search term.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {jobs.map((job) => {
            const isSaved = savedIds.has(job.id);
            const isApplied = appliedIds.has(job.id);
            const busy = busyJobId === job.id;
            return (
              <Card key={job.id} className="flex flex-col p-5 transition-shadow hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{job.title}</h3>
                      {job.is_sample && <SampleBadge />}
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-slate-600">{job.company}</p>
                  </div>
                  {isApplied && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {job.location}
                  </p>
                  <p>{job.experience_level} &middot; {job.salary}</p>
                  <p className="text-slate-500">Skills: {job.skills}</p>
                  <p className="text-xs text-slate-400">Source: {job.source}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  {!appliedOnly && (
                    <button
                      onClick={() => (isSaved ? unsaveJob(job) : saveJob(job))}
                      disabled={busy}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                        isSaved
                          ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      {isSaved ? 'Saved' : 'Save job'}
                    </button>
                  )}
                  <button
                    onClick={() => applyToJob(job)}
                    disabled={busy || isApplied}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isApplied ? 'Applied' : 'Mark as applied'}
                  </button>
                  {job.application_url && (
                    <a
                      href={job.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Open listing <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
