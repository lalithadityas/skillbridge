/**
 * Seamless horizontal auto-rolling marquee of clean, transparent
 * monochrome SVG company wordmarks for the deep slate-blue divider.
 */

function MicrosoftLogo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="8" height="8" fill="currentColor" opacity="0.95" />
        <rect x="11" y="1" width="8" height="8" fill="currentColor" opacity="0.72" />
        <rect x="1" y="11" width="8" height="8" fill="currentColor" opacity="0.72" />
        <rect x="11" y="11" width="8" height="8" fill="currentColor" opacity="0.52" />
      </svg>
      <span className="font-display text-[17px] font-semibold tracking-tight">Microsoft</span>
    </span>
  );
}

function AmazonLogo() {
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <span className="font-display text-[18px] font-bold tracking-tight lowercase">amazon</span>
      <svg width="46" height="8" viewBox="0 0 46 8" fill="none" aria-hidden="true" className="-mt-0.5">
        <path
          d="M3 2C12 7 29 7.2 40 2.5"
          stroke="#F8C0A1"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M37.5 1L41.5 2.3L39.2 6"
          stroke="#F8C0A1"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function GoogleLogo() {
  return (
    <span className="font-display text-[19px] font-semibold tracking-[-0.02em]">
      Google
    </span>
  );
}

function JpmcLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <polygon
          points="6,1 14,1 19,6 19,14 14,19 6,19 1,14 1,6"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
        />
        <polygon points="8,7 12,7 13,10 12,13 8,13 7,10" fill="currentColor" opacity="0.6" />
      </svg>
      <span className="font-display text-[16px] font-bold tracking-[0.06em]">JPMC</span>
    </span>
  );
}

function FlipkartLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="14" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 13V7H13M8 10H12" stroke="#F8C0A1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-[17px] font-extrabold italic tracking-tight">Flipkart</span>
    </span>
  );
}

function PayPalLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true">
        <path
          d="M4.5 16L6.4 3.5H11.8C14.2 3.5 15.6 4.7 15.2 7.1C14.8 9.6 13 10.8 10.4 10.8H8L7.2 16H4.5Z"
          fill="currentColor"
          opacity="0.95"
        />
        <path
          d="M6.8 18.5L8.2 9H12.4C14.3 9 15.5 10 15.2 11.9C14.9 13.9 13.4 14.9 11.3 14.9H9.5L8.9 18.5H6.8Z"
          fill="#F8C0A1"
          opacity="0.88"
        />
      </svg>
      <span className="font-display text-[17px] font-extrabold italic tracking-tight">PayPal</span>
    </span>
  );
}

function LinkedInLogo() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-display text-[17px] font-extrabold tracking-tight">Linked</span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] bg-white/95 font-display text-[12px] font-extrabold text-[#242E47]">
        in
      </span>
    </span>
  );
}

function StripeLogo() {
  return (
    <span className="font-display text-[20px] font-extrabold tracking-[-0.04em] lowercase">
      stripe
    </span>
  );
}

function AdobeLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="18" height="16" viewBox="0 0 18 16" fill="none" aria-hidden="true">
        <path d="M1 15L6.5 1H11.5L17 15H13.2L9 4.5L6.2 11.4H9.4L10.8 15H1Z" fill="currentColor" />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight">Adobe</span>
    </span>
  );
}

function AtlassianLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M5.8 9.4C5.4 8.7 4.4 8.8 4.1 9.5L1.1 16.5C0.9 17 1.3 17.5 1.8 17.5H6.5C6.9 17.5 7.2 17.2 7.3 16.8C7.8 14.3 7.3 11.6 5.8 9.4Z"
          fill="currentColor"
          opacity="0.72"
        />
        <path
          d="M10.4 2.8C9.9 2 8.7 2.1 8.4 2.9C6.8 6.9 7.1 12.1 10.6 17C10.8 17.3 11.1 17.5 11.5 17.5H17.2C17.8 17.5 18.2 16.9 17.9 16.4L10.4 2.8Z"
          fill="currentColor"
        />
      </svg>
      <span className="font-display text-[16px] font-bold tracking-tight">Atlassian</span>
    </span>
  );
}

function GoldmanSachsLogo() {
  return (
    <span className="font-editorial text-[21px] font-normal tracking-wide">
      Goldman Sachs
    </span>
  );
}

function SalesforceLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
        <path
          d="M6.8 14.5H18.4C21 14.5 23 12.6 23 10.2C23 8.1 21.4 6.3 19.3 6C18.7 3.4 16.4 1.5 13.7 1.5C11.6 1.5 9.7 2.6 8.7 4.4C8.2 4.2 7.6 4.1 7 4.1C4.6 4.1 2.7 6 2.7 8.4C1.7 9 1 10.1 1 11.3C1 13.1 2.6 14.5 4.5 14.5H6.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
      </svg>
      <span className="font-display text-[16px] font-semibold tracking-tight lowercase">salesforce</span>
    </span>
  );
}

const LOGOS = [
  { name: 'Microsoft', Component: MicrosoftLogo },
  { name: 'Amazon', Component: AmazonLogo },
  { name: 'Google', Component: GoogleLogo },
  { name: 'JPMC', Component: JpmcLogo },
  { name: 'Flipkart', Component: FlipkartLogo },
  { name: 'PayPal', Component: PayPalLogo },
  { name: 'LinkedIn', Component: LinkedInLogo },
  { name: 'Stripe', Component: StripeLogo },
  { name: 'Adobe', Component: AdobeLogo },
  { name: 'Atlassian', Component: AtlassianLogo },
  { name: 'Goldman Sachs', Component: GoldmanSachsLogo },
  { name: 'Salesforce', Component: SalesforceLogo },
];

export default function CompanyLogoMarquee() {
  return (
    <div
      className="border-y border-white/10 bg-[#242E47] py-8 sm:py-10 text-white"
      aria-label="Target employers and hiring partners"
    >
      <div className="sb-marquee-viewport">
        <div className="sb-marquee-track" style={{ animationDuration: '40s' }}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? 'true' : undefined}
              className="flex items-center gap-14 pr-14 sm:gap-20 sm:pr-20"
            >
              {LOGOS.map(({ name, Component: renderLogo }) => (
                <div
                  key={`${copy}-${name}`}
                  className="shrink-0 select-none scale-110 text-white/80 transition-colors duration-200 hover:text-white"
                  title={name}
                >
                  {renderLogo()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
