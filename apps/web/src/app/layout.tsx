import './globals.css';
import Sidebar from '@/components/Sidebar';
import { Send } from 'lucide-react';

export const metadata = {
  title: 'Instagram',
  description: 'Instagram Web Dark Mode Clone',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen bg-black text-[#f5f5f5] antialiased selection:bg-neutral-700 selection:text-white">
        <Sidebar />
        <div className="md:ml-[72px] min-h-screen pb-16 md:pb-0">
          {children}
        </div>

        {/* Floating Messages button as seen in bottom-right of the screenshot */}
        <div className="fixed bottom-4 right-5 z-40 hidden md:flex items-center gap-2 rounded-full border border-neutral-800 bg-[#121212]/90 backdrop-blur-md px-4 py-2 text-sm font-semibold text-white shadow-2xl hover:bg-neutral-800 cursor-pointer transition">
          <Send className="h-4 w-4" />
          <span>Messages</span>
        </div>
      </body>
    </html>
  );
}
