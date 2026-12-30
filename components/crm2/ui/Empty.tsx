import type { ReactNode } from 'react';
import { IconCheck } from '../icons';

export function Empty({
  title,
  hint,
  action,
  icon,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="new" style={{ padding: '34px 16px', textAlign: 'center' }}>
      <span className="tile" style={{ margin: '0 auto 12px' }}>
        {icon ?? <IconCheck size={18} />}
      </span>
      <p style={{ fontWeight: 600 }}>{title}</p>
      {hint ? (
        <p className="mu sm" style={{ marginTop: 4 }}>
          {hint}
        </p>
      ) : null}
      {action ? <div style={{ marginTop: 12 }}>{action}</div> : null}
    </div>
  );
}
