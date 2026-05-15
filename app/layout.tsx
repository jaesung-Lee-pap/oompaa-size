import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OOMPAA Size Advisor',
  description: '나에게 딱 맞는 OOMPAA 사이즈를 찾아드려요.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#b9dbf9',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-oompaa-base font-sans text-oompaa-black">
        <div className="mx-auto max-w-mobile min-h-screen flex flex-col">
          <header className="px-6 pt-12 pb-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="OOMPAA"
              className="mx-auto h-12 w-auto object-contain"
            />
            <p className="text-sm font-medium text-oompaa-black/60 mt-4">
              나에게 딱 맞는 사이즈를 추천해드려요
            </p>
          </header>
          <main className="flex-1 px-5 py-6 flex flex-col">{children}</main>
        </div>
      </body>
    </html>
  );
}
