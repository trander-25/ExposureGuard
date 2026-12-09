import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main-content" className="document-page">
      <h1>This page is unavailable.</h1>
      <p>Your portfolio workspace is one click away.</p>
      <Link href="/">Return to Exposure Guard →</Link>
    </main>
  );
}
