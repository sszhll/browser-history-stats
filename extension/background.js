// 监听扩展安装事件
chrome.runtime.onInstalled.addListener(function() {
  console.log('浏览器历史统计扩展已安装')
})

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'syncHistory') {
    fetchHistoryItems(request.startTime, request.endTime, sendResponse)
    return true
  } else if (request.action === 'getHistoryCount') {
    getHistoryCount(sendResponse)
    return true
  } else if (request.action === 'syncAndInject') {
    syncAndInject(sendResponse)
    return true
  } else if (request.action === 'exportToFile') {
    exportHistoryToFile(sendResponse)
    return true
  }
})

/**
 * 获取历史记录并注入到网页
 */
async function syncAndInject(callback) {
  try {
    const result = await fetchHistoryItems(null, null, null)

    if (!result.success) {
      callback({ success: false, error: result.error })
      return
    }

    // 查找所有标签页
    const tabs = await chrome.tabs.query({})

    // 过滤出 localhost 的标签页
    const localhostTabs = tabs.filter(function(tab) {
      if (!tab.url) return false
      try {
        var urlObj = new URL(tab.url)
        var hostname = urlObj.hostname
        return hostname === 'localhost' || hostname === '127.0.0.1'
      } catch (e) {
        return false
      }
    })

    if (localhostTabs.length > 0) {
      // 向每个 localhost 标签页发送数据
      for (var i = 0; i < localhostTabs.length; i++) {
        if (localhostTabs[i].id) {
          chrome.tabs.sendMessage(localhostTabs[i].id, {
            action: 'injectData',
            items: result.items
          })
        }
      }
      callback({ success: true, count: result.items.length, injectedTo: localhostTabs.length + '个标签页' })
    } else {
      callback({ success: true, count: result.items.length, injectedTo: '没有打开的标签页，请先打开 http://localhost:3000' })
    }
  } catch (error) {
    console.error('同步和注入失败:', error)
    callback({ success: false, error: error.message })
  }
}

/**
 * 获取历史记录
 */
async function fetchHistoryItems(startTime, endTime, callback) {
  try {
    const result = await chrome.history.search({
      text: '',
      startTime: startTime || 0,
      endTime: endTime || Date.now(),
      maxResults: 100000
    })

    const items = result.map(function(item) {
      return {
        id: String(item.id),
        url: item.url,
        title: item.title || '',
        domain: extractDomain(item.url),
        visitTime: item.lastVisitTime || Date.now(),
        visitCount: item.visitCount || 1,
        typedCount: item.typedCount || 0,
        lastVisitTime: item.lastVisitTime || Date.now()
      }
    })

    if (callback) {
      callback({ success: true, items: items, count: items.length })
    }

    return { success: true, items: items, count: items.length }
  } catch (error) {
    console.error('获取历史记录失败:', error)
    const errorResult = { success: false, error: error.message }
    if (callback) {
      callback(errorResult)
    }
    return errorResult
  }
}

/**
 * 获取历史记录总数
 */
async function getHistoryCount(callback) {
  try {
    const result = await chrome.history.search({
      text: '',
      maxResults: 1
    })

    let totalCount = 0
    if (result.length > 0) {
      const earliest = await chrome.history.search({
        text: '',
        maxResults: 10000000,
        startTime: 0
      })
      totalCount = earliest.length
    }

    callback({ success: true, count: totalCount })
  } catch (error) {
    console.error('获取历史记录数量失败:', error)
    callback({ success: false, error: error.message })
  }
}

/**
 * 从 URL 中提取域名
 */
function extractDomain(url) {
  try {
    var urlObj = new URL(url)
    return urlObj.hostname
  } catch (e) {
    return url
  }
}

/**
 * 导出历史记录到文件
 */
async function exportHistoryToFile(callback) {
  try {
    const result = await fetchHistoryItems(null, null, null)

    if (!result.success) {
      callback({ success: false, error: result.error })
      return
    }

    // 创建 JSON 数据
    const jsonData = JSON.stringify({
      items: result.items,
      exportTime: Date.now(),
      count: result.items.length
    }, null, 2)

    // 在 Service Worker 中使用 Data URL 代替 Blob URL
    const dataUrl = 'data:application/json;charset=utf-8,' + encodeURIComponent(jsonData)

    // 触发下载
    chrome.downloads.download({
      url: dataUrl,
      filename: 'history_data.json',
      saveAs: true
    }, function(downloadId) {
      if (chrome.runtime.lastError) {
        callback({ success: false, error: chrome.runtime.lastError.message })
      } else {
        callback({ success: true, count: result.items.length, downloadId: downloadId })
      }
    })
  } catch (error) {
    console.error('导出历史记录失败:', error)
    callback({ success: false, error: error.message })
  }
}
