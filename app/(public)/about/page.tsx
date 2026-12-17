import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import PageHeader from "@/components/shared/PageHeader";
import Placeholder from "@/components/shared/Placeholder";
import { getSiteContent } from "@/lib/queries/site-content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}: our mission, why we were founded, our values and our team.`,
};

async function AboutPage() {
  const content = await getSiteContent();
  return (
    <>
      <PageHeader
        eyebrow="About"
        title={`About ${site.name}`}
        aside={
          <Image
            src="/brand/ghti-crest.svg"
            alt="The GHTI crest: a dove descending on an open Bible, with the name Great Harvest Theological Institute"
            width={400}
            height={480}
            preload
            className="h-auto w-28 sm:w-36 lg:w-44"
          />
        }
      >
        <p>{content.aboutIntro ?? site.fullName ?? `A ${site.ministry} institution.`}</p>
      </PageHeader>

      <div className="mx-auto w-full max-w-3xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <Section title="Our mission">
          {content.mission ? (
            <p className="font-display text-2xl leading-snug text-primary">{content.mission}</p>
          ) : (
            <Placeholder what="the mission statement." input={9} />
          )}
        </Section>

        <Section title="Our motivation">
          {content.history ? (
            <div className="space-y-4 leading-relaxed text-secondary">
              {content.history.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <Placeholder what="why GHTI was founded." input={9} />
          )}
        </Section>

        <Section title="Why choose GHTI">
          {content.values ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {content.values.map((value) => (
                <li
                  key={value.title}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <h3 className="font-display text-lg font-bold text-primary">{value.title}</h3>
                  <p className="mt-2 leading-relaxed text-secondary">{value.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Placeholder what="GHTI's values." input={9} />
          )}
        </Section>

        <Section title="Our team">
          {content.team ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {content.team.map((person) => (
                <li
                  key={person.title}
                  className="flex items-center gap-4 rounded-xl border border-l-4 border-border border-l-accent bg-card p-5 shadow-sm"
                >
                  {person.image ? (
                    <Image
                      src={person.image}
                      alt={person.title}
                      width={128}
                      height={128}
                      sizes="64px"
                      className="size-16 shrink-0 rounded-full border border-border bg-muted object-cover object-top"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted text-secondary"
                    >
                      <UserRound className="size-7" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold text-primary">{person.title}</p>
                    <p className="mt-1 text-sm text-secondary">{person.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Placeholder what="the names and roles of GHTI's officers." input={32} />
          )}
        </Section>

        <p className="border-t border-border pt-8 text-secondary">
          Read our{" "}
          <Link
            href="/statement-of-faith"
            className="font-semibold text-accent-strong hover:underline"
          >
            Statement of Faith
          </Link>
          , or see our{" "}
          <Link href="/academics" className="font-semibold text-accent-strong hover:underline">
            programmes
          </Link>
          .
        </p>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-bold tracking-tight text-primary">{title}</h2>
      <div aria-hidden className="mt-3 h-1 w-12 rounded-full bg-accent" />
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default AboutPage;
