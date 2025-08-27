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

    // Check if email configuration exists
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email configuration not found, using demo mode')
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
    }

    // Import nodemailer dynamically
    const nodemailer = await import('nodemailer')
    
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      // Thêm options để hỗ trợ less secure apps
      secure: false,
      tls: {
        rejectUnauthorized: false
      }
    })

    // Email content for admin
    const mailOptions = {
      from: `"Tạp Hóa Xanh Website" <${process.env.EMAIL_USER}>`,
      to: 'taphoaxanhtp@gmail.com',
      subject: `Liên hệ từ website: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #22c55e; border-bottom: 2px solid #22c55e; padding-bottom: 10px;">
            Thông Tin Liên Hệ Mới
          </h2>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Thông tin người gửi:</h3>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555; width: 120px;">Họ và tên:</td>
                <td style="padding: 8px 0; color: #333;">${firstName} ${lastName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Email:</td>
                <td style="padding: 8px 0; color: #333;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Số điện thoại:</td>
                <td style="padding: 8px 0; color: #333;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Tiêu đề:</td>
                <td style="padding: 8px 0; color: #333;">${subject}</td>
              </tr>
            </table>
          </div>
          
          <div style="background: #e0fbe2; padding: 20px; border-radius: 8px; border-left: 4px solid #22c55e;">
            <h3 style="color: #22c55e; margin-top: 0;">Nội dung tin nhắn:</h3>
            <p style="color: #333; line-height: 1.6; margin: 0;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              <strong>Thời gian gửi:</strong> ${new Date().toLocaleString('vi-VN')}
            </p>
          </div>
          
          <div style="margin-top: 20px; text-align: center; color: #666; font-size: 12px;">
            <p>Email này được gửi tự động từ form liên hệ của website Tạp Hóa Xanh</p>
          </div>
        </div>
      `
    }

    // Send email to admin
    console.log('📧 Đang gửi email đến admin:', 'taphoaxanhtp@gmail.com')
    const adminResult = await transporter.sendMail(mailOptions)
    console.log('✅ Email admin đã gửi:', adminResult.messageId)

    // Email confirmation for customer
    const confirmationMailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Xác nhận liên hệ - Tạp Hóa Xanh',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #22c55e; margin: 0;">Tạp Hóa Xanh</h1>
            <p style="color: #666; margin: 10px 0;">Cảm ơn bạn đã liên hệ với chúng tôi!</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Thông tin liên hệ của bạn:</h3>
            <p><strong>Họ và tên:</strong> ${firstName} ${lastName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Số điện thoại:</strong> ${phone}</p>
            <p><strong>Tiêu đề:</strong> ${subject}</p>
            <p><strong>Nội dung:</strong> ${message}</p>
          </div>
          
          <div style="background: #e0fbe2; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #22c55e; margin-top: 0;">Chúng tôi sẽ phản hồi sớm nhất!</h3>
            <p style="color: #333; margin: 0;">
              Đội ngũ chăm sóc khách hàng của Tạp Hóa Xanh sẽ xem xét và phản hồi tin nhắn của bạn trong thời gian sớm nhất.
            </p>
          </div>
          
          <div style="margin-top: 30px; text-align: center; color: #666; font-size: 14px;">
            <p>Trân trọng,<br>Đội ngũ Tạp Hóa Xanh</p>
          </div>
        </div>
      `
    }

    // Send confirmation email
    console.log('📧 Đang gửi email xác nhận đến:', email)
    const confirmResult = await transporter.sendMail(confirmationMailOptions)
    console.log('✅ Email xác nhận đã gửi:', confirmResult.messageId)

    return NextResponse.json({
      success: true,
      message: 'Gửi tin nhắn thành công! Chúng tôi sẽ phản hồi sớm nhất.'
    })

  } catch (error) {
    console.error('Lỗi khi gửi email:', error)
    return NextResponse.json(
      { success: false, message: 'Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại sau.' },
      { status: 500 }
    )
  }
}
