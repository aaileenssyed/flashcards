import './globals.css';

export const metadata = {
  title: 'ISC2 CC Flashcards',
  description: 'Simple flashcards for security and networking terminology.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
