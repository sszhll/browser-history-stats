import { DB_CONFIG } from './schema'
import type { HistoryItem, HistoryQueryOptions, TimeRange } from '@/types'

class HistoryDB {
  private db: IDBDatabase | null = null

  /**
   * 初始化数据库
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_CONFIG.dbName, DB_CONFIG.dbVersion)

      request.onerror = () => {
        reject(new Error('Failed to open database'))
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // 创建历史记录存储
        if (!db.objectStoreNames.contains(DB_CONFIG.storeName)) {
          const store = db.createObjectStore(DB_CONFIG.storeName, {
            keyPath: 'id',
          })

          // 创建索引
          store.createIndex('url', 'url', { unique: false })
          store.createIndex('domain', 'domain', { unique: false })
          store.createIndex('visitTime', 'visitTime', { unique: false })
          store.createIndex('lastVisitTime', 'lastVisitTime', { unique: false })
        }
      }
    })
  }

  /**
   * 批量插入历史记录
   */
  async batchInsert(items: HistoryItem[]): Promise<number> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([DB_CONFIG.storeName], 'readwrite')
      const store = transaction.objectStore(DB_CONFIG.storeName)

      let count = 0

      items.forEach((item) => {
        const request = store.put(item)
        request.onsuccess = () => {
          count++
        }
      })

      transaction.oncomplete = () => {
        resolve(count)
      }

      transaction.onerror = () => {
        reject(new Error('Failed to batch insert'))
      }
    })
  }

  /**
   * 查询所有历史记录
   */
  async getAll(): Promise<HistoryItem[]> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([DB_CONFIG.storeName], 'readonly')
      const store = transaction.objectStore(DB_CONFIG.storeName)
      const request = store.getAll()

      request.onsuccess = () => {
        resolve(request.result)
      }

      request.onerror = () => {
        reject(new Error('Failed to get all items'))
      }
    })
  }

  /**
   * 根据时间范围查询
   */
  async getByTimeRange(range: TimeRange): Promise<HistoryItem[]> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([DB_CONFIG.storeName], 'readonly')
      const store = transaction.objectStore(DB_CONFIG.storeName)
      const index = store.index('visitTime')

      const items: HistoryItem[] = []

      const request = index.openCursor(IDBKeyRange.lowerBound(range.start, true))

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          const item = cursor.value as HistoryItem
          if (item.visitTime <= range.end) {
            items.push(item)
            cursor.continue()
          } else {
            resolve(items)
          }
        } else {
          resolve(items)
        }
      }

      request.onerror = () => {
        reject(new Error('Failed to get items by time range'))
      }
    })
  }

  /**
   * 根据域名查询
   */
  async getByDomain(domain: string): Promise<HistoryItem[]> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([DB_CONFIG.storeName], 'readonly')
      const store = transaction.objectStore(DB_CONFIG.storeName)
      const index = store.index('domain')
      const request = index.getAll(domain)

      request.onsuccess = () => {
        resolve(request.result)
      }

      request.onerror = () => {
        reject(new Error('Failed to get items by domain'))
      }
    })
  }

  /**
   * 通用查询
   */
  async query(options: HistoryQueryOptions = {}): Promise<HistoryItem[]> {
    const { timeRange, domain, limit, offset } = options

    let items: HistoryItem[]

    if (timeRange) {
      items = await this.getByTimeRange(timeRange)
    } else if (domain) {
      items = await this.getByDomain(domain)
    } else {
      items = await this.getAll()
    }

    // 关键词过滤
    if (options.keyword) {
      const keyword = options.keyword.toLowerCase()
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(keyword) ||
          item.url.toLowerCase().includes(keyword)
      )
    }

    // 分页
    if (offset) {
      items = items.slice(offset)
    }
    if (limit) {
      items = items.slice(0, limit)
    }

    return items
  }

  /**
   * 获取记录总数
   */
  async count(): Promise<number> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([DB_CONFIG.storeName], 'readonly')
      const store = transaction.objectStore(DB_CONFIG.storeName)
      const request = store.count()

      request.onsuccess = () => {
        resolve(request.result)
      }

      request.onerror = () => {
        reject(new Error('Failed to count items'))
      }
    })
  }

  /**
   * 清空数据库
   */
  async clear(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([DB_CONFIG.storeName], 'readwrite')
      const store = transaction.objectStore(DB_CONFIG.storeName)
      const request = store.clear()

      request.onsuccess = () => {
        resolve()
      }

      request.onerror = () => {
        reject(new Error('Failed to clear database'))
      }
    })
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}

// 导出单例
export const historyDB = new HistoryDB()
