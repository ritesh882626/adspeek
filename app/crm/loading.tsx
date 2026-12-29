export default function CrmLoading() {
  return (
    <div className="min-h-screen md:pl-[236px]" role="status" aria-label="Loading">
      <div className="h-14 border-b border-crm-border flex items-center px-4 md:px-6 text-xs text-crm-muted">Loading…</div>
      <div className="p-4 md:p-6 max-w-[1200px] flex flex-col gap-4 animate-pulse motion-reduce:animate-none">
        <div className="h-7 w-40 rounded-lg bg-crm-border/60" />
        <div className="h-20 rounded-2xl bg-white border border-crm-border" />
        <div className="h-72 rounded-2xl bg-white border border-crm-border" />
      </div>
    </div>
  );
}
