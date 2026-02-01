// 内容脚本：将历史数据注入到网页
(function() {
  // 只在 localhost 页面运行
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return
  }

  console.log('Content script loaded on:', window.location.href)

  // 监听来自扩展的消息
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'injectData') {
      console.log('Received data items:', request.items ? request.items.length : 0)

      // 方式1: 存储到 window 对象
      try {
        window.__historyData__ = {
          items: request.items || [],
          timestamp: Date.now()
        }
        console.log('Stored to window.__historyData__')
      } catch (e) {
        console.error('Failed to store to window:', e)
      }

      // 方式2: 触发自定义事件通知页面
      try {
        var event = new CustomEvent('historyDataReady', {
          detail: { items: request.items || [] }
        })
        window.dispatchEvent(event)
        console.log('Dispatched historyDataReady event')
      } catch (e) {
        console.error('Failed to dispatch event:', e)
      }

      sendResponse({ success: true })
    }
    return false
  })
})()
