// import { NextResponse } from 'next/server';
// import { executeQuery } from '@/lib/db';

// interface HomepageProduct {
//   id: number
//   name: string
//   price: number
//   discount: number
//   images: string
//   slug: string
//   description: string
//   category?: string
// }

// // In-memory cache cho homepage products - tối ưu hóa memory
// let homepageCache: {
//   data: HomepageProduct[];
//   timestamp: number;
// } | null = null;

// // Giảm cache duration để tối ưu memory
// const CACHE_DURATION = 3 * 60 * 1000; // 3 phút - giảm để tối ưu memory

// // GET /api/products/homepage - Tối ưu hóa cho homepage
// export async function GET() {
//   try {
//     // Check cache first
//     if (homepageCache && Date.now() - homepageCache.timestamp < CACHE_DURATION) {
//       return NextResponse.json({
//         success: true,
//         data: homepageCache.data,
//         total: homepageCache.data.length,
//         cached: true
//       }, {
//         headers: {
//           'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=360',
//           'X-Cache': 'HIT',
//           'Content-Type': 'application/json',
//         }
//       });
//     }

//     // Tối ưu hóa query - chỉ lấy dữ liệu cần thiết cho homepage
//     const rows = await executeQuery<HomepageProduct[]>(`
//       SELECT 
//         p.id,
//         p.name,
//         p.price,
//         p.discount,
//         p.images,
//         p.slug,
//         p.description,
//         c.name as category
//       FROM product p
//       LEFT JOIN category c ON p.category_id = c.id
//       WHERE p.deletedAt IS NULL
//       ORDER BY p.id DESC
//       LIMIT 16
//     `)

//     // Tối ưu hóa function xử lý URL hình ảnh
//     const processImageUrl = (imagePath: string | null): string => {
//       if (!imagePath) {
//         return '/client/images/product-placeholder-1.png'
//       }
      
//       // Nếu là URL đầy đủ (từ database)
//       if (imagePath.startsWith('http')) {
//         return imagePath
//       }
      
//       // Nếu là đường dẫn tương đối
//       if (imagePath.startsWith('/')) {
//         return imagePath
//       }
      
//       // Nếu là tên file trong thư mục client/images
//       if (imagePath.startsWith('client/images/')) {
//         return '/' + imagePath
//       }
      
//       // Nếu là tên file khác, thêm prefix
//       return '/client/images/' + imagePath
//     }

//     // Tối ưu hóa format product data với xử lý hình ảnh
//     const formattedProducts = rows.map(row => ({
//       ...row,
//       images: processImageUrl(row.images)
//     }))

//     // Update cache
//     homepageCache = {
//       data: formattedProducts,
//       timestamp: Date.now()
//     };

//     return NextResponse.json({
//       success: true,
//       data: formattedProducts,
//       total: formattedProducts.length,
//       cached: false
//     }, {
//       headers: {
//         'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=360',
//         'X-Cache': 'MISS',
//         'Content-Type': 'application/json',
//       }
//     })
    
//   } catch (error) {
//     console.error('Error fetching homepage products:', error)
//     return NextResponse.json({
//       success: false,
//       message: 'Internal server error',
//       error: process.env.NODE_ENV === 'development' ? error : undefined
//     }, {
//       status: 500,
//       headers: {
//         'Content-Type': 'application/json',
//       }
//     })
//   }
// }
