import { NextRequest, NextResponse } from 'next/server'

/**
 * API 路由：接收浏览器扩展发送的历史数据
 * 数据直接返回给客户端，由客户端的 IndexedDB 存储
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { items } = body

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Invalid data format' },
        { status: 400 }
      )
    }

    // 直接返回成功，由客户端处理存储
    return NextResponse.json({
      success: true,
      received: items.length,
      items: items
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json(
      { error: 'Failed to sync data' },
      { status: 500 }
    )
  }
}

/**
 * GET 方法返回配置信息
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'History sync API is ready'
  })
}
