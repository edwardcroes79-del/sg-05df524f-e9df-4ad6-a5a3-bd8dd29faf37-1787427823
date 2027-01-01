import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { SEO } from "@/components/SEO";
import { supabase } from "@/integrations/supabase/client";
import {
  ABOUT_PAGE_CONTENT,
  ABOUT_PAGE_SLUG,
  ABOUT_PAGE_TITLE,
  ABOUT_PUBLIC_TITLE,
  getAboutPublicTitle,
  parseAboutSections,
} from "@/lib/aboutPage";

type AboutPageState = {
  title: string;
  content: string;
};

function isFounderSection(heading: string | null) {
  return String(heading || "").trim().toLowerCase() === "meet the founder";
}

function isClosingSection(heading: string | null) {
  return String(heading || "").trim().toLowerCase() === "closing message";
}

export default function AboutPage() {
  const [page, setPage] = useState<AboutPageState>({
    title: ABOUT_PAGE_TITLE,
    content: ABOUT_PAGE_CONTENT,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAboutPage() {
      try {
        const { data } = await supabase
          .from("website_pages")
          .select("title, content")
          .eq("slug", ABOUT_PAGE_SLUG)
          .maybeSingle();

        if (data) {
          setPage({
            title: data.title || ABOUT_PAGE_TITLE,
            content: data.content || ABOUT_PAGE_CONTENT,
          });
        }
      } catch (error) {
        console.error("Failed to load about page", error);
      } finally {
        setLoading(false);
      }
    }

    void loadAboutPage();
  }, []);

  const publicTitle = getAboutPublicTitle(page.title);
  const sections = useMemo(() => parseAboutSections(page.content || ABOUT_PAGE_CONTENT), [page.content]);
  const introSection = sections.find((section) => section.heading === null) || null;
  const contentSections = sections.filter((section) => section.heading !== null);

  return (
    <>
      <SEO
        title={`${publicTitle} | Aruba Royalty Stamp`}
        description="Learn more about Royalty Stamp, our mission, and the founder building digital loyalty solutions for Aruba and the wider Caribbean."
      />
      <div className="min-h-screen bg-background text-foreground">
        <section className="border-b border-border/60 bg-card/60">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <Link href="/" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_18rem] lg:items-end">
              <div className="space-y-6">
                <div className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
                  Published
                </div>
                <div className="space-y-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    Aruba-built digital loyalty
                  </p>
                  <h1 className="max-w-4xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                    {publicTitle || ABOUT_PUBLIC_TITLE}
                  </h1>
                  <p className="max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">
                    Royalty Stamp helps businesses replace paper cards with a modern loyalty experience built for Aruba and the wider Caribbean market.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 rounded-[1.75rem] border border-border bg-background p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Focus</p>
                  <p className="mt-2 text-base font-semibold text-foreground">Simple digital loyalty for local businesses</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Built in</p>
                  <p className="mt-2 text-base font-semibold text-foreground">Aruba</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Region</p>
                  <p className="mt-2 text-base font-semibold text-foreground">Caribbean markets</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-16 lg:space-y-20">
              {introSection && (
                <section className="grid gap-8 border-b border-border/60 pb-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,22rem)] lg:items-start">
                  <div
                    className="space-y-5 [&>p]:text-lg [&>p]:leading-8 [&>p]:text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground"
                    dangerouslySetInnerHTML={{ __html: introSection.html }}
                  />
                  <div className="rounded-[1.75rem] border border-border bg-card p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">What we do</p>
                    <p className="mt-3 text-lg font-semibold leading-8 text-foreground">
                      We help businesses reward repeat customers with digital stamp cards that are simple to manage and easy to use.
                    </p>
                  </div>
                </section>
              )}

              {contentSections.map((section) => {
                if (isFounderSection(section.heading)) {
                  return (
                    <section key={section.heading} className="grid gap-10 lg:grid-cols-[minmax(18rem,28rem)_minmax(0,1fr)] lg:items-start">
                      <div className="overflow-hidden rounded-[2rem] border border-border bg-card">
                        <div className="relative aspect-[4/5] w-full bg-muted">
                          <Image
                            src="/founder-edward-croes.png"
                            alt="Edward Croes, Founder of Royalty Stamp"
                            fill
                            sizes="(min-width: 1024px) 28rem, (min-width: 640px) 70vw, 100vw"
                            className="object-cover object-top"
                            priority
                          />
                        </div>
                        <div className="space-y-2 border-t border-border px-6 py-5">
                          <p className="text-2xl font-heading font-bold text-foreground">Edward Croes</p>
                          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                            Founder of Royalty Stamp
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">Leadership</p>
                          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            {section.heading}
                          </h2>
                        </div>
                        <div
                          className="space-y-5 [&>p]:text-lg [&>p]:leading-8 [&>p]:text-muted-foreground [&>p:first-child]:text-foreground [&>p:first-child]:font-semibold [&_strong]:font-semibold [&_strong]:text-foreground"
                          dangerouslySetInnerHTML={{ __html: section.html }}
                        />
                      </div>
                    </section>
                  );
                }

                if (isClosingSection(section.heading)) {
                  return (
                    <section key={section.heading} className="rounded-[2rem] border border-primary/20 bg-primary/5 px-6 py-10 text-center sm:px-10">
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-primary">Closing Message</p>
                      <div
                        className="mx-auto mt-5 max-w-3xl space-y-5 [&>p]:text-lg [&>p]:leading-8 [&>p]:text-muted-foreground [&>p:first-child]:font-heading [&>p:first-child]:text-2xl [&>p:first-child]:font-bold [&>p:first-child]:uppercase [&>p:first-child]:tracking-[0.14em] [&>p:first-child]:text-foreground [&_strong]:font-semibold [&_strong]:text-foreground"
                        dangerouslySetInnerHTML={{ __html: section.html }}
                      />
                    </section>
                  );
                }

                return (
                  <section key={section.heading} className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                        Royalty Stamp
                      </p>
                      <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
                        {section.heading}
                      </h2>
                    </div>
                    <div
                      className="space-y-5 [&>p]:text-lg [&>p]:leading-8 [&>p]:text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground"
                      dangerouslySetInnerHTML={{ __html: section.html }}
                    />
                  </section>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </>
  );
}