import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppSplashScreen } from '@/components/brand/AppSplashScreen';
import { APP_METADATA_TITLE, APP_NAME } from '@/lib/constants/branding';

export const viewport: Viewport = {
  themeColor: '#7357D9',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: APP_METADATA_TITLE,
  description: 'Cozy personal travel planner for South Korea winter adventures with Dubu.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/favicon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <AppSplashScreen />
      </body>
    </html>
  );
}



