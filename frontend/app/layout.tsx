import "./globals.css";

export const metadata = {
  title: "DreamPulse",
  description: "A vibrant, privacy-preserving sleep DApp on FHEVM"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


