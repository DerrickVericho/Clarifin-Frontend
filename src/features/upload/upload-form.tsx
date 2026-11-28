// The upload page for people who may upload: what to send, and the form that sends it.
export function UploadForm() {
  return (
    <main className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-24">
      <h1 className="font-display text-heading md:text-heading-lg">
        Upload a filing
      </h1>
      <p className="mt-4 max-w-xl text-body-lg text-muted">
        One issuer's inlineXBRL.zip from IDX, up to 25 MiB.
      </p>
    </main>
  );
}
