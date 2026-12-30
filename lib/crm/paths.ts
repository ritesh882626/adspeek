export function isCrmOrPortalPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === '/crm' ||
    pathname.startsWith('/crm/') ||
    pathname === '/client' ||
    pathname.startsWith('/client/') ||
    pathname === '/portal' ||
    pathname.startsWith('/portal/') ||
    pathname === '/q' ||
    pathname.startsWith('/q/')
  );
}
