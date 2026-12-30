'use client';

import { Empty } from '../ui';
import { useClientPortal } from './ClientFrame';

export default function ClientFilesClient() {
  const { home } = useClientPortal();
  const driveUrl = home?.client?.drive_url;

  return (
    <div className="col" style={{ gap: 14 }}>
      <div>
        <h1>Files</h1>
        <p className="mu sm">Your shared Drive folder for logos, photos and documents</p>
      </div>

      <section className="card" style={{ padding: 24 }}>
        {driveUrl ? (
          <div className="fx sb">
            <div>
              <h2 style={{ marginBottom: 4 }}>Shared folder</h2>
              <p className="mu sm">Upload product photos, brand files and documents here.</p>
            </div>
            <a
              href={driveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn bk"
            >
              Open your Drive folder
            </a>
          </div>
        ) : (
          <Empty title="Your folder is not ready yet" />
        )}
      </section>
    </div>
  );
}
