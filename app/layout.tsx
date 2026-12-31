import "./style.css";
export const metadata = {
  title: "BriefReady · Scope review",
  description:
    "Review client requests against the original words, clarify the gaps and prepare a project brief.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
