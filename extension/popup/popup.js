// DOM 元素
var statusEl = document.getElementById('status')
var totalCountEl = document.getElementById('totalCount')
var syncButton = document.getElementById('syncButton')
var exportButton = document.getElementById('exportButton')
var progressContainer = document.getElementById('progressContainer')
var progressBar = document.getElementById('progressBar')
var openAppLink = document.getElementById('openAppLink')

// 扩展加载时获取历史记录总数
document.addEventListener('DOMContentLoaded', function() {
  loadHistoryCount()
})

// 绑定同步按钮事件
syncButton.addEventListener('click', syncHistory)

// 绑定导出按钮事件
exportButton.addEventListener('click', exportHistory)

/**
 * 加载历史记录总数
 */
function loadHistoryCount() {
  chrome.runtime.sendMessage({ action: 'getHistoryCount' }, function(response) {
    if (response.success) {
      totalCountEl.textContent = formatNumber(response.count)
    } else {
      totalCountEl.textContent = '获取失败'
    }
  })
}

/**
 * 同步历史记录
 */
async function syncHistory() {
  if (syncButton.disabled) return

  setSyncing(true)
  setStatus('正在同步...')

  try {
    chrome.runtime.sendMessage(
      { action: 'syncAndInject' },
      function(response) {
        if (!response.success) {
          setStatus('同步失败: ' + response.error)
          setSyncing(false)
          return
        }

        setStatus('同步完成！' + response.injectedTo)
        setSyncing(false)
      }
    )
  } catch (error) {
    setStatus('同步失败: ' + error.message)
    setSyncing(false)
  }
}

/**
 * 导出历史记录到文件
 */
async function exportHistory() {
  if (exportButton.disabled) return

  exportButton.disabled = true
  exportButton.textContent = '导出中...'
  setStatus('正在导出历史记录...')

  try {
    chrome.runtime.sendMessage(
      { action: 'exportToFile' },
      function(response) {
        if (!response.success) {
          setStatus('导出失败: ' + response.error)
          exportButton.disabled = false
          exportButton.textContent = '导出到文件'
          return
        }

        setStatus('成功导出 ' + formatNumber(response.count) + ' 条记录！')
        exportButton.disabled = false
        exportButton.textContent = '导出到文件'
      }
    )
  } catch (error) {
    setStatus('导出失败: ' + error.message)
    exportButton.disabled = false
    exportButton.textContent = '导出到文件'
  }
}

/**
 * 设置同步状态
 */
function setSyncing(syncing) {
  syncButton.disabled = syncing
  if (syncing) {
    syncButton.classList.add('syncing')
    syncButton.textContent = '同步中...'
    progressContainer.classList.remove('hidden')
  } else {
    syncButton.classList.remove('syncing')
    syncButton.textContent = '同步历史记录'
    progressContainer.classList.add('hidden')
  }
}

/**
 * 更新状态文本
 */
function setStatus(text) {
  statusEl.textContent = text
}

/**
 * 格式化数字
 */
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}
