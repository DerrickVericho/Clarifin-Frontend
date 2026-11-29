"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, Fragment, useId, useState } from "react";

import { meKey } from "@/api/auth";
import { ApiError, errorText } from "@/api/client";
import {
  type IngestResult,
  MAX_UPLOAD_BYTES,
  uploadFiling,
} from "@/api/filings";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const COUNT = new Intl.NumberFormat("en");

// The upload page for people who may upload: what to send, and the form that sends it.
export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const client = useQueryClient();
  const upload = useMutation({
    mutationFn: uploadFiling,
    // The role may have changed since /me was read; once it no longer uploads, the gate hides the page.
    onError: (error) => {
      if (error instanceof ApiError && error.code === "FORBIDDEN") {
        void client.invalidateQueries({ queryKey: meKey });
      }
    },
  });
  const sizeErrorId = useId();

  const tooLarge = file !== null && file.size > MAX_UPLOAD_BYTES;

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (file && !tooLarge) {
      upload.mutate(file);
    }
  }

  return (
    <main className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-24">
      <h1 className="font-display text-heading md:text-heading-lg">
        Upload a filing
      </h1>
      <p className="mt-4 max-w-xl text-body-lg text-muted">
        One issuer's inlineXBRL.zip from IDX, up to 25 MiB.
      </p>

      <form onSubmit={submit} className="mt-10 flex max-w-xl flex-col gap-4">
        <label className="flex flex-col gap-2">
          Filing ZIP
          <input
            type="file"
            accept=".zip,application/zip"
            disabled={upload.isPending}
            aria-invalid={tooLarge}
            aria-describedby={tooLarge ? sizeErrorId : undefined}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              upload.reset();
            }}
            className={`rounded-2xl border border-line bg-canvas p-3 text-caption file:mr-4 file:rounded-full file:border file:border-ink file:bg-canvas file:px-4 file:py-2 file:text-ink ${FOCUS_RING}`}
          />
        </label>
        {tooLarge && (
          <p id={sizeErrorId} className="text-caption">
            This file is larger than 25 MiB.
          </p>
        )}
        <button
          type="submit"
          disabled={!file || tooLarge || upload.isPending}
          className={`self-start rounded-full bg-ink px-5 py-3 text-on-ink disabled:opacity-50 ${FOCUS_RING}`}
        >
          {upload.isPending ? "Uploading…" : "Upload"}
        </button>
        {upload.isError && (
          <p
            role="alert"
            className="rounded-2xl border border-line bg-fog px-4 py-3"
          >
            {errorText(upload.error)}
          </p>
        )}
      </form>

      {/* The live region is always there, so a screen reader announces the summary when it fills. */}
      {/* biome-ignore lint/a11y/useSemanticElements: <output> allows only phrasing content, and the summary holds headings and a list */}
      <div role="status" className="mt-10 max-w-xl">
        {upload.data && <UploadSummary result={upload.data} />}
      </div>
    </main>
  );
}

// What the backend stored for one upload, as a Neutral Card.
function UploadSummary({ result }: { result: IngestResult }) {
  const { filing, stored, warnings } = result;
  const period =
    filing.quarter === 4
      ? `${filing.fiscal_year} Annual`
      : `${filing.fiscal_year} Q${filing.quarter}`;
  const rows = [
    ["Ticker", filing.ticker],
    ["Company", filing.entity_name],
    ["Period", period],
    ["Roles", COUNT.format(stored.roles)],
    ["Numeric facts", COUNT.format(stored.numeric_facts)],
    ["Disclosures", COUNT.format(stored.disclosures)],
  ] as const;

  return (
    <section className="rounded-3xl bg-mist p-6 md:p-8">
      <h2 className="font-display text-heading-sm">
        {result.status === "ingested" ? "Filing stored" : "Already stored"}
      </h2>
      {result.status === "duplicate" && (
        <p className="mt-2 text-muted">
          This filing was uploaded before; nothing changed.
        </p>
      )}

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {rows.map(([term, value]) => (
          <Fragment key={term}>
            <dt className="text-muted">{term}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>

      {warnings.length > 0 && (
        <>
          <h3 className="mt-6 font-medium">Warnings</h3>
          <ul className="mt-2 list-disc pl-5 text-caption">
            {warnings.map((warning, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the list never reorders and a warning may repeat
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
