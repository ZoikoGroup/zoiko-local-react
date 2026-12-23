import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import { FaLocationDot, FaXTwitter } from "react-icons/fa6";
import { FiMapPin } from "react-icons/fi";

type FooterLink = {
  title: string;
  href: string;
};

type FooterSection = {
  title: string;
  links: FooterLink[];
};

const footerSections: FooterSection[] = [
  {
    title: "Platform",
    links: [
      { title: "Local Phone Numbers", href: "/local-business-number" },
      { title: "Virtual Phone Numbers", href: "/virtual-phone-numbers" },
      { title: "Business Phone Numbers", href: "/business-communications" },
      { title: "Business Calling", href: "#" },
      { title: "International Calling", href: "#" },
      { title: "Video Meetings", href: "#" },
      { title: "AI Receptionist", href: "#" },
      { title: "Call Routing", href: "#" },
      { title: "Business Workspace", href: "/business-communications" },
      { title: "Insights & Analytics", href: "#" },
      { title: "Mobile Apps", href: "/business-mobile-phone-app" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { title: "Individuals", href: "#" },
      { title: "Small Businesses", href: "#" },
      { title: "Enterprises", href: "#" },
      { title: "International Expansion", href: "/international-expansion" },
      { title: "Remote Teams", href: "/remote-teams" },
      { title: "Customer Service Teams", href: "/customer-support" },
      { title: "Diaspora Entrepreneurs", href: "/diaspora-founders" },
    ],
  },
  {
    title: "Global Coverage",
    links: [
      { title: "United States", href: "/us-local-phone-numbers" },
      { title: "United Kingdom", href: "/uk-local-phone-numbers" },
      { title: "Canada", href: "/canada-local-phone-numbers" },
      { title: "Europe", href: "/europe-local-phone-numbers" },
      { title: "Africa", href: "/africa-local-phone-numbers" },
      { title: "Asia-Pacific", href: "#" },
      { title: "Caribbean", href: "/caribbean-local-phone-numbers" },
      { title: "Middle East", href: "#" },
      { title: "View All Countries", href: "#" },
    ],
  },
  {
    title: "Plans & Pricing",
    links: [
      { title: "Compare Plans", href: "/pricing#core-plans" },
      { title: "Number Pricing", href: "/pricing#core-plans" },
      { title: "Calling Rates", href: "#" },
      { title: "AI Receptionist Pricing", href: "#" },
      { title: "Start Free Trial", href: "#" },
      {
        title: "Enterprise Sales",
        href: "/contact-sales#request-sales-consultation",
      },
    ],
  },
  {
    title: "Resources & Support",
    links: [
      { title: "Resource Center", href: "#" },
      { title: "Help Center", href: "#" },
      { title: "Getting Started", href: "#" },
      { title: "Guides & Tutorials", href: "#" },
      { title: "Blog & Insights", href: "#" },
      { title: "FAQs", href: "#" },
      { title: "Contact Support", href: "/contact-support" },
      { title: "Service Status", href: "/status" },
    ],
  },
  {
    title: "Compare & Switch",
    links: [
      { title: "Switch from Skype", href: "/switch-from-skype" },
      { title: "Google Voice Alternative", href: "/google-voice-alternative" },
      { title: "Quo / OpenPhone Alternative", href: "/openphone-alternative" },
      { title: "Teams Phone Alternative", href: "/teams-phone-alternative" },
      { title: "Number Porting", href: "/number-porting" },
    ],
  },
  {
    title: "Company",
    links: [
      { title: "About Zoiko Local", href: "/about-us" },
      {
        title: "Zoiko Communications Group",
        href: "/zoiko-communications-group",
      },
      { title: "Zoiko Group", href: "#" },
      { title: "Our Global Presence", href: "#" },
      { title: "Careers", href: "/careers" },
      { title: "Press & Media", href: "/press" },
      { title: "Partnerships", href: "#" },
      { title: "Trust Center", href: "#" },
    ],
  },
];

const headquarters = [
  {
    title: "Global Headquarters",
    lines: [
      "1401 21st Street, Suite R",
      "Sacramento, CA 95811",
      "United States",
    ],
  },
  {
    title: "European & UK Headquarters",
    lines: [
      "167-169 Great Portland Street",
      "5th Floor, London W1W 5PF",
      "United Kingdom",
    ],
  },
  {
    title: "Pan-African Headquarters",
    lines: ["Johannesburg", "South Africa"],
  },
  {
    title: "Pan-Asian Headquarters",
    lines: ["Bengaluru", "India"],
  },
];

const legalRows: FooterLink[][] = [
  [
    { title: "Trust Center", href: "#" },
    { title: "Privacy Policy", href: "/zoiko-local-privacy-policy" },
    { title: "Terms of Service", href: "/terms-of-service" },
    { title: "Acceptable Use Policy", href: "/acceptable-use-policy" },
    { title: "Data Processing Agreement", href: "/data-processing-agreement" },
    { title: "AI Terms", href: "/ai-terms" },
  ],
  [
    { title: "Recording & Consent", href: "/recording-and-consent" },
    { title: "Emergency Calling", href: "/emergency-calling" },
    { title: "Number Porting", href: "/number-porting" },
    { title: "Law Enforcement Requests", href: "/law-enforcement" },
    { title: "Accessibility", href: "/accessibility" },
    { title: "Cookie Policy", href: "#" },
    { title: "Cookie Preferences", href: "#" },
  ],
];

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/zoiko-local",
    Icon: FaLinkedin,
  },
  { label: "X (Twitter)", href: "https://x.com/ZoikoLocal", Icon: FaXTwitter },
  {
    label: "Facebook",
    href: "https://www.facebook.com/zoikolocal",
    Icon: FaFacebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/zoikolocal",
    Icon: FaInstagram,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@ZoikoLocal",
    Icon: FaYoutube,
  },
];

const bottomLinks: FooterLink[] = [
  { title: "Privacy", href: "/zoiko-local-privacy-policy" },
  { title: "Terms", href: "/terms-of-service" },
  { title: "Accessibility", href: "/accessibility" },
  { title: "Status", href: "/status" },
];

const outlineButton =
  "rounded-full border border-white/80 px-5 py-2 text-sm font-medium text-white transition hover:bg-white/10";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-[#0b5a4f] to-[#0a5248] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-10 pb-8">
        {/* Top Section */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          {/* Brand & Tagline */}
          <div>
            <Link
              href="/"
              aria-label="Zoiko Local home"
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
                <FaLocationDot className="h-6 w-6 text-[#ff5a12]" />
              </span>
              <span className="flex items-start text-3xl font-bold leading-none tracking-tight">
                <span className="text-[#f26a22]">ZOIKO</span>
                <span className="text-white">LOCAL</span>
                <span className="ml-0.5 text-xs leading-none">™</span>
              </span>
            </Link>
            <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
              Sound Local. Stay Close.
            </h2>
            <p className="mt-2 text-sm text-white/90">
              Local phone numbers, business calling, video meetings and
              AI-powered communications.
            </p>
          </div>

          {/* CTAs & Social Icons */}
          <div className="flex flex-col items-start gap-5 pt-2 lg:items-end">
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/get-local-number" className={outlineButton}>
                Find a Number
              </Link>
              <Link
                href="/contact-sales#request-sales-consultation"
                className={outlineButton}
              >
                Contact Sales
              </Link>
              <Link
                href="/pricing#core-plans"
                className="rounded-full bg-[#ff5a12] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#e84e0b]"
              >
                Start Free Trial
              </Link>
            </div>

            <div className="flex items-center gap-4 lg:pr-1">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="transition hover:text-emerald-200"
                >
                  <Icon size={label === "YouTube" ? 22 : 20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-4 mb-3 h-px bg-white/20" />

        {/* 7-Column Navigation Links */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[109fr_102fr_93fr_95fr_113fr_118fr_104fr] lg:gap-x-3">
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 text-sm font-semibold">{section.title}</h3>
              <ul>
                {section.links.map((link) => (
                  <li key={link.title} className="text-xs leading-[22px]">
                    <Link
                      href={link.href}
                      className="text-white/90 transition hover:text-white hover:underline"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="mt-3 mb-3 h-px bg-white/20" />

        {/* Headquarters Section */}
        <div>
          <h3 className="mb-3 text-lg font-semibold">
            Zoiko Group Headquarters
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {headquarters.map((hq) => (
              <div key={hq.title} className="flex items-start gap-2.5">
                <FiMapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold">{hq.title}</h4>
                  <address className="mt-0.5 text-xs not-italic leading-5 text-white/85">
                    {hq.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </address>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="mt-4 mb-3 h-px bg-white/20" />

        {/* Trust, Legal & Regulatory */}
        <div>
          <h3 className="mb-3 text-lg font-semibold">
            Trust, Legal &amp; Regulatory
          </h3>
          <div className="space-y-2 text-xs text-white/90">
            {legalRows.map((row, rowIndex) => (
              <ul key={rowIndex} className="flex flex-wrap gap-y-1">
                {row.map((link) => (
                  <li
                    key={link.title}
                    className="border-l border-white/40 px-4 leading-5 first:border-l-0 first:pl-0"
                  >
                    <Link
                      href={link.href}
                      className="transition hover:text-white hover:underline"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          {/* Legal Info Blocks */}
          <div className="mt-6 grid gap-8 md:grid-cols-3 md:gap-14">
            <InfoBlock
              title="Platform Ownership"
              text="Zoiko Local is a trading name of Zoiko Communications Group Inc., a Zoiko Group company."
            />
            <InfoBlock
              title="Availability & Reliability"
              text="Number availability, activation, identity verification, emergency calling, porting, calls, messaging, recording, AI features, taxes and data processing vary by market, number type, plan, carrier and applicable law."
            />
            <InfoBlock
              title="Trademarks & Comparisons"
              text="Third-party names and marks belong to their respective owners. References for comparison or migration do not imply affiliation, sponsorship or endorsement."
            />
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#08423b]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Zoiko Local. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-6">
            {bottomLinks.map((link) => (
              <Link
                key={link.title}
                href={link.href}
                className="transition hover:underline"
              >
                {link.title}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h4 className="mb-1.5 text-sm font-semibold">{title}</h4>
      <p className="text-xs leading-5 text-white/85">{text}</p>
    </div>
  );
}
