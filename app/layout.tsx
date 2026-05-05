import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'testDaemon - Task Management',
  description: 'A production-ready task management application built with Clean Architecture',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <h1>testDaemon</h1>
            <p>Task Management with Clean Architecture</p>
          </header>
          <main className="main">{children}</main>
          <footer className="footer">
            <p>Built with Next.js, TypeScript, and Clean Architecture</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
