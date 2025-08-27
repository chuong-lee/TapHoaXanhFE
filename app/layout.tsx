import './styles.scss';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ui/ErrorBoundary';
import PWAComponents from './components/pwa/PWAComponents';
import QueryProvider from './providers/QueryProvider';
import WishlistNotification from './components/ui/WishlistNotification';
// import DynamicCSSLoader from './components/ui/DynamicCSSLoader';
import Script from "next/script";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: {
    default: 'T.H.X',
    template: '%s | Tạp Hóa Xanh'
  },
  description: 'Tạp Hóa Xanh - Ứng dụng mua sắm tạp hóa trực tuyến với đầy đủ các mặt hàng thiết yếu, giao hàng nhanh chóng và giá cả hợp lý.',
  keywords: 'tạp hóa, mua sắm, thực phẩm, đồ gia dụng, giao hàng, online',
  authors: [{ name: 'Tạp Hóa Xanh Team' }],
  creator: 'Tạp Hóa Xanh',
  publisher: 'Tạp Hóa Xanh',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/icons/icon-192x192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Tạp Hóa Xanh',
  },
  openGraph: {
    type: 'website',
    siteName: 'Tạp Hóa Xanh',
    title: 'Tạp Hóa Xanh - Mua sắm tiện lợi, chất lượng đảm bảo',
    description: 'Ứng dụng mua sắm tạp hóa trực tuyến với đầy đủ các mặt hàng thiết yếu.',
    url: 'https://taphoaxanh.com',
    images: [
      {
        url: '/icons/icon-512x512.png',
        width: 512,
        height: 512,
        alt: 'Tạp Hóa Xanh Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tạp Hóa Xanh - Mua sắm tiện lợi',
    description: 'Ứng dụng mua sắm tạp hóa trực tuyến với đầy đủ các mặt hàng thiết yếu.',
    images: ['/icons/icon-512x512.png'],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#22c55e',
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="16x16"/>
       
        <meta name="msapplication-TileColor" content="#22c55e" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#22c55e" />
        
        {/* Bootstrap CSS - CDN với preload */}
        <link 
          rel="preload"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/css/bootstrap.min.css" 
          as="style"
        />
        <noscript>
          <link 
            href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/css/bootstrap.min.css" 
            rel="stylesheet" 
            integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN" 
            crossOrigin="anonymous"
          />
        </noscript>
        
        {/* Font Awesome */}
        <link 
          rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          crossOrigin="anonymous"
        />
        
        {/* Preload critical resources */}
        <link rel="preload" href="/api/products/homepage" as="fetch" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="/localhost" />
        
        {/* Preload critical images with priority */}
        <link rel="preload" href="/client/images/logo.svg" as="image" type="image/svg+xml" />
        
        {/* Resource hints for performance */}
        <link rel="preconnect" href="//localhost" />
        <link rel="dns-prefetch" href="//cdnjs.cloudflare.com" />
        <link rel="dns-prefetch" href="//cdn.jsdelivr.net" />
        
        {/* Performance optimization */}
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#22c55e" />
      </head>
      <body>

        <ErrorBoundary>
          <QueryProvider>
            <AuthProvider>
              <Header />
              
              {children}
              
              <WishlistNotification />
             
              {/* Tawk.to Chat Widget */}
              <Script
                id="tawk-to-script"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                  __html: `
                    var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
                    (function(){
                    var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
                    s1.async=true;
                    s1.src='https://embed.tawk.to/68ad7de1e7c2cf192a46cce6/1j3ir7eom';
                    s1.charset='UTF-8';
                    s1.setAttribute('crossorigin','*');
                    s0.parentNode.insertBefore(s1,s0);
                    })();
                  `
                }}
              />

              
              <Footer />
              <PWAComponents />
            </AuthProvider>
          </QueryProvider>
        </ErrorBoundary>
        
        {/* Bootstrap JS - lazy load */}
        <Script 
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"
          strategy="lazyOnload"
        />
        

        

      </body>
    </html>
  );
}