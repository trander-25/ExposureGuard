'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="document-page">
      <h1>The workspace could not load.</h1>
      <p>Try loading the page again. Your saved portfolio remains in this browser.</p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
