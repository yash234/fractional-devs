import "./styles.css";
export const metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-brand="volt">
      <body>{children}</body>
    </html>
  );
}
