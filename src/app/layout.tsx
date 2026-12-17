import "@fontsource-variable/inter/latin.css";
import "@fontsource-variable/space-grotesk/latin.css";
import "@fontsource-variable/jetbrains-mono/latin.css";
import "./style.css";
export const metadata = {
  title: "The Architecture of Me — Sandesh Kumar",
  description: "Every room has a story. Every project has a purpose.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
