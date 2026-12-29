import { getCrmDataSource } from '@/lib/crm/env';
import { mockCrmData } from './mock';
import { sheetsCrmData } from './sheets';
import { CrmData } from './types';

export * from './types';

export function getCrmData(): CrmData {
  return getCrmDataSource() === 'sheets' ? sheetsCrmData : mockCrmData;
}
