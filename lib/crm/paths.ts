export function isCrmOrPortalPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === '/crm' ||
    pathname.startsWith('/crm/') ||
    pathname === '/client' ||
    pathname.startsWith('/client/') ||
    pathname === '/crm2' ||
    pathname.startsWith('/crm2/') ||
    pathname === '/client2' ||
    pathname.startsWith('/client2/') ||
    pathname === '/q2' ||
    pathname.startsWith('/q2/') ||
    pathname === '/q' ||
    pathname.startsWith('/q/')
  );
}
