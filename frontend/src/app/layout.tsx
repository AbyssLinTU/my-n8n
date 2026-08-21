import '../index.css';
import { TanstackQueryProvider } from '../provider/TanstackQuery';

export const metadata = {
  title: 'my-n8n | Toxic Workflow Engine',
  description: 'Cyberpunk Toxic Green Workflow Automation Canvas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#070A08] text-gray-100 font-sans antialiased overflow-hidden selection:bg-[#00FF66] selection:text-black">
        <TanstackQueryProvider>
          {children}
        </TanstackQueryProvider>
      </body>
    </html>
  );
}
