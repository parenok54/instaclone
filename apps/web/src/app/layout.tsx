import './globals.css';
import TopNav from '@/components/TopNav';

export const metadata = {
  title: 'Instagram MVP',
  description: 'A minimal social app',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <TopNav />
        <div className="mx-auto max-w-5xl px-4">{children}</div>
      </body>
    </html>
  );
}
