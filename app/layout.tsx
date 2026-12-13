export const metadata = { title: '3D 跑道搶答測試' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body style={{ fontFamily: 'sans-serif', margin: 0, backgroundColor: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
