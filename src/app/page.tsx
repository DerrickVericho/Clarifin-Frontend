import {
  Ban,
  Building2,
  Calculator,
  ChartLine,
  CheckCheck,
  DatabaseZap,
  FileDown,
  FileText,
  MessageSquareText,
  PenLine,
  Percent,
  ShieldCheck,
  Table2,
  TrendingUp,
} from "lucide-react";

import { Suspense } from "react";

import { LoginFailedNotice } from "@/features/auth/login-failed-notice";
import { SignInLink } from "@/features/auth/sign-in-link";
import { TiltCard } from "@/ui/tilt-card";

const STEPS = [
  {
    icon: MessageSquareText,
    title: "Request",
    text: "You name a listed company and the years you want.",
  },
  {
    icon: DatabaseZap,
    title: "Coverage",
    text: "It checks which filings are stored and which are missing.",
  },
  {
    icon: Calculator,
    title: "Compute",
    text: "Ratios and growth are calculated in code, never by a model.",
  },
  {
    icon: PenLine,
    title: "Write",
    text: "Agents draft the narrative from the computed table.",
  },
  {
    icon: CheckCheck,
    title: "Verify",
    text: "Every number in the draft is checked against that table.",
  },
  {
    icon: FileDown,
    title: "Deliver",
    text: "You get the finished report as a PDF.",
  },
];

const CONTENTS = [
  {
    icon: Building2,
    title: "Company profile",
    text: "Who the company is and how it reports, taken from the filing itself.",
  },
  {
    icon: Table2,
    title: "Financial statements",
    text: "Balance sheet, income and cash flow across every period you ask for.",
  },
  {
    icon: Percent,
    title: "Sector ratios",
    text: "Chosen for the kind of business, computed in code.",
  },
  {
    icon: TrendingUp,
    title: "Growth",
    text: "Year over year and quarter over quarter.",
  },
  {
    icon: FileText,
    title: "Narrative",
    text: "What happened and why, including one-off items the notes disclose.",
  },
  {
    icon: ChartLine,
    title: "Charts",
    text: "Drawn from the same tables the text cites.",
  },
];

const LEFT_OUT = [
  {
    title: "Forecasts",
    text: "Projections are an analyst's judgement, not something a filing contains.",
  },
  {
    title: "Target prices and ratings",
    text: "Buy, hold and sell calls follow from a forecast.",
  },
  {
    title: "Valuation multiples",
    text: "P/E and peer tables need share prices, which filings don't carry.",
  },
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

// Landing page: what the report agents produce, how they work, and sign-in.
export default function Home() {
  return (
    <>
      <main>
        {/* Reading search params suspends prerendering, so only the notice waits for the request. */}
        <Suspense fallback={null}>
          <LoginFailedNotice />
        </Suspense>
        <section
          aria-labelledby="hero-title"
          className="mx-auto max-w-page px-4 py-16 text-center md:px-6 md:py-24"
        >
          <h1
            id="hero-title"
            className="mx-auto max-w-5xl text-balance font-display text-heading md:text-heading-lg lg:text-display"
          >
            Broker-grade company research, <em>written by agents.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-body-lg text-muted">
            Name an Indonesian listed company and the years you want. Clarifin's
            agents read its IDX filings, compute every figure in code and check
            each number they write, so the report traces back to the source.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SignInLink
              className={`rounded-full bg-ink px-5 py-3 text-on-ink ${FOCUS_RING}`}
            >
              Sign in with Google
            </SignInLink>
            <a
              href="#how-it-works"
              className={`rounded-full border border-ink px-5 py-3 ${FOCUS_RING}`}
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-caption text-muted">
            Report generation is in development.
          </p>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="steps-title"
          className="scroll-mt-16 bg-fog"
        >
          <div className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-20">
            <h2
              id="steps-title"
              className="text-balance font-display text-heading-xs md:text-heading"
            >
              From one request to a checked report
            </h2>
            <ol className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li
                  key={title}
                  className="step-light rounded-2xl bg-mist p-4 text-muted"
                  style={{ animationDelay: `${index * 0.5}s` }}
                >
                  <Icon className="size-6 text-ink" strokeWidth={1.5} />
                  <h3 className="mt-3 font-medium text-ink">{title}</h3>
                  <p className="mt-1 text-caption">{text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 h-0.5 overflow-hidden rounded-full bg-line">
              <div className="step-progress h-full origin-left bg-ink" />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="principle-title"
          className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-20"
        >
          <div className="rounded-3xl bg-accent p-6 text-on-accent md:p-10">
            <ShieldCheck className="size-8" strokeWidth={1.5} />
            <h2
              id="principle-title"
              className="mt-4 text-balance font-display text-heading-xs md:text-heading"
            >
              Numbers never come from a language model
            </h2>
            <p className="mt-4 max-w-2xl text-body-lg">
              Every figure is parsed from a tagged filing and computed in code.
              Models only read and write prose, and each number in a draft is
              checked against the computed table before a report ships.
            </p>
          </div>
        </section>

        <section aria-labelledby="contents-title" className="bg-fog">
          <div className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-20">
            <h2
              id="contents-title"
              className="font-display text-heading-xs md:text-heading"
            >
              What's in a report
            </h2>
            <ul className="mt-10 grid gap-4 [perspective:1000px] sm:grid-cols-2 lg:grid-cols-3">
              {CONTENTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="card-in">
                  <TiltCard className="h-full rounded-3xl bg-mist px-5 py-8">
                    <Icon className="size-7" strokeWidth={1.5} />
                    <h3 className="mt-4 text-subheading font-medium">
                      {title}
                    </h3>
                    <p className="mt-2 text-body text-muted">{text}</p>
                  </TiltCard>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="left-out-title"
          className="mx-auto max-w-page px-4 py-16 md:px-6 md:py-20"
        >
          <h2
            id="left-out-title"
            className="font-display text-heading-xs md:text-heading"
          >
            What a report leaves out
          </h2>
          <p className="mt-4 max-w-2xl text-body-lg text-muted">
            Each of these needs a guess or a share price, so Clarifin leaves
            them out rather than invent them.
          </p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {LEFT_OUT.map(({ title, text }) => (
              <li key={title} className="flex gap-3">
                <Ban className="mt-1 size-5 shrink-0" strokeWidth={1.5} />
                <div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-1 text-body text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line">
        <p className="mx-auto max-w-page px-4 py-8 text-caption text-muted md:px-6">
          Clarifin is a personal analysis tool. Its reports are not investment
          advice.
        </p>
      </footer>
    </>
  );
}
