export type WebsitePageRecord = {
  title: string;
  slug: string;
  content: string;
  updated_at: string | null;
};

export type AboutSection = {
  heading: string | null;
  html: string;
};

export const ABOUT_PAGE_SLUG = "about";
export const ABOUT_PAGE_TITLE = "About Us";
export const ABOUT_PUBLIC_TITLE = "About Royalty Stamp";

export const ABOUT_PAGE_CONTENT = `
<p>Royalty Stamp is a digital loyalty platform created to help businesses build stronger relationships with their customers.</p>
<p>Designed with the Caribbean market in mind, Royalty Stamp makes customer loyalty simple, modern and convenient. Businesses can replace traditional paper loyalty cards with digital cards, allowing customers to collect stamps and enjoy rewards directly from their smartphones.</p>
<p>Our goal is to make digital loyalty accessible to businesses of different sizes while helping them encourage repeat visits, reward customer appreciation and grow their businesses.</p>

<h2>Our Story</h2>
<p>Royalty Stamp was created with a simple idea: customer loyalty should be easy to manage and rewarding for everyone.</p>
<p>Traditional paper loyalty cards can be inconvenient for businesses and customers. We wanted to offer a modern alternative that makes collecting stamps and rewarding loyal customers easier.</p>
<p>Developed in Aruba, Royalty Stamp is built with the needs of local businesses and the wider Caribbean market in mind.</p>

<h2>Our Mission</h2>
<p>Our mission is to help businesses build lasting customer relationships through simple, accessible and innovative digital loyalty solutions.</p>
<p>We believe that every customer deserves to feel appreciated and every business should have the opportunity to reward loyalty.</p>

<h2>Meet the Founder</h2>
<p><strong>Edward Croes</strong><br />Founder of Royalty Stamp</p>
<p>Royalty Stamp was developed with the vision of bringing modern digital loyalty solutions to businesses in Aruba and the wider Caribbean.</p>
<p>With a focus on practical technology and the needs of local businesses, the platform aims to make customer loyalty easier to manage while creating a better experience for both businesses and their customers.</p>
<p>The vision is to continue developing Royalty Stamp into a valuable digital loyalty platform for businesses throughout the Caribbean.</p>

<h2>Our Commitment</h2>
<p>We are committed to continuously improving Royalty Stamp, listening to the needs of businesses and developing practical technology that makes customer loyalty easier and more accessible.</p>

<h2>Closing Message</h2>
<p><strong>BUILT FOR BUSINESSES. DESIGNED FOR LOYALTY.</strong></p>
<p>Royalty Stamp is proud to support businesses in Aruba as they embrace modern technology and build stronger connections with their customers.</p>
`.trim();

export const ABOUT_PAGE_FALLBACK: WebsitePageRecord = {
  title: ABOUT_PAGE_TITLE,
  slug: ABOUT_PAGE_SLUG,
  content: ABOUT_PAGE_CONTENT,
  updated_at: null,
};

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function withAboutPageFallback<T extends { slug: string; title?: string; content?: string; updated_at?: string | null }>(pages: T[]) {
  const nextPages = [...pages];
  const hasAboutPage = nextPages.some((page) => page.slug === ABOUT_PAGE_SLUG);

  if (!hasAboutPage) {
    nextPages.push(ABOUT_PAGE_FALLBACK as T);
  }

  return nextPages.sort((left, right) => String(left.title || "").localeCompare(String(right.title || "")));
}

export function parseAboutSections(content: string): AboutSection[] {
  const normalizedContent = content.trim();
  if (!normalizedContent) {
    return [];
  }

  const sections: AboutSection[] = [];
  const headingPattern = /<h2[^>]*>(.*?)<\/h2>/gi;
  let currentHeading: string | null = null;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = headingPattern.exec(normalizedContent)) !== null) {
    const htmlBeforeHeading = normalizedContent.slice(lastIndex, match.index).trim();
    if (htmlBeforeHeading) {
      sections.push({
        heading: currentHeading,
        html: htmlBeforeHeading,
      });
    }

    currentHeading = stripHtml(match[1]);
    lastIndex = headingPattern.lastIndex;
  }

  const trailingHtml = normalizedContent.slice(lastIndex).trim();
  if (trailingHtml || currentHeading) {
    sections.push({
      heading: currentHeading,
      html: trailingHtml,
    });
  }

  return sections.length > 0 ? sections : [{ heading: null, html: normalizedContent }];
}

export function getAboutPublicTitle(title?: string | null) {
  const normalizedTitle = String(title || "").trim();
  if (!normalizedTitle || normalizedTitle === ABOUT_PAGE_TITLE) {
    return ABOUT_PUBLIC_TITLE;
  }
  return normalizedTitle;
}