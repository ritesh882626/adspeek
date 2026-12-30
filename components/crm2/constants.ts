export const STAGES = [
  'New',
  'Ready',
  'Contacted',
  'Meeting',
  'Quote sent',
  'Won',
  'Lost',
] as const;

export const SOURCES = [
  'Meta ads',
  'Apollo',
  'Google Business',
  'Google search',
  'LinkedIn',
  'Website',
  'Someone told us',
] as const;

export const PROJECT_STAGES = [
  'Content',
  'Design',
  'Build',
  'Approve',
  'Launch',
  'Support',
  'Closed',
] as const;

export const TASK_STATUS = ['To do', 'Doing', 'Stuck', 'Ready to check', 'Done'] as const;
export const CHECK_STATUS = ['Waiting', 'Sent by client', 'Done', 'Not needed'] as const;
