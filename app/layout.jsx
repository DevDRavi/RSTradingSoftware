import './globals.css';
import { CountryProvider } from '../contexts/CountryContext';

export const metadata = {
  title: 'AXIS | Driven Parts',
  description: 'Dynamic 3D automotive spare parts marketplace',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><CountryProvider>{children}</CountryProvider></body>
    </html>
  );
}
