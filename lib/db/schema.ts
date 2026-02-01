import type { DBConfig, HistoryItem } from '@/types'

export const DB_CONFIG: DBConfig = {
  dbName: 'url-history-db',
  dbVersion: 1,
  storeName: 'history',
}

export interface DBSchema extends IDBDatabase {
  objectStoreNames: DOMStringList & {
    contains(name: 'history'): boolean
  }
}

export type HistoryStore = IDBObjectStore & {
  name: 'history'
  keyPath: 'id'
  indexes: {
    url: IDBIndex
    domain: IDBIndex
    visitTime: IDBIndex
    lastVisitTime: IDBIndex
  }
}
