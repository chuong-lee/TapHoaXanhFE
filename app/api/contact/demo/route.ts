import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { firstName, lastName, email, phone, subject, message } = body

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !subject || !message) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng điền đầy đủ thông tin' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Email không hợp lệ' },
        { status: 400 }
      )
    }

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Log the contact information (for demo purposes)
    console.log('=== CONTACT FORM SUBMISSION ===')
    console.log('Name:', `${firstName} ${lastName}`)
    console.log('Email:', email)
    console.log('Phone:', phone)
    console.log('Subject:', subject)
    console.log('Message:', message)
    console.log('Time:', new Date().toLocaleString('vi-VN'))
    console.log('================================')

    return NextResponse.json({
      success: true,
      message: 'Gửi tin nhắn thành công! (Demo mode - Email đã được ghi log)'
    })

  } catch (error) {
    console.error('Lỗi khi xử lý form liên hệ:', error)
    return NextResponse.json(
      { success: false, message: 'Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại sau.' },
      { status: 500 }
    )
  }
}
