const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export type SiteConfig = {
  name: string;
  shortName: string;
  nameFa: string;
  brandLabel: string;
  tagline: string;
  description: string;
  url: string;
  phone: string;
  phoneDisplay: string;
  email: string;
  address: string;
  instagramHandle: string;
  workingHours: string;
  returnWindowDays: number;
  deliveryTimeText: string;
  demoNotice: string;
};

/**
 * Shared brand, contact and policy values.
 *
 * Phone and address are clearly marked placeholders for this demo; pages,
 * metadata and the footer all read from this file so a single change updates
 * the whole storefront.
 */
export const siteConfig = {
  name: "MONO ACCESSORY",
  shortName: "MONO",
  nameFa: "مونو اکسسوری",
  brandLabel: "اکسسوری",
  tagline: "اکسسوری‌های مینیمال برای روزهای واقعی",
  description:
    "فروشگاه آنلاین جواهرات استیل، اکسسوری و عینک؛ طراحی مینیمال برای زنان امروز.",
  url: rawSiteUrl,
  phone: "+982100000000",
  phoneDisplay: "۰۲۱-۰۰۰۰۰۰۰۰",
  email: "mina.gahrzi.dev@gmail.com",
  address: "تهران، خیابان نمونه، پلاک ۰",
  instagramHandle: "mono.accessory",
  workingHours: "شنبه تا پنجشنبه، ۱۰ تا ۱۸",
  returnWindowDays: 7,
  deliveryTimeText: "۲ تا ۵ روز کاری",
  demoNotice: "این وب‌سایت یک نمونه‌ی نمایشی است و فروش واقعی انجام نمی‌شود.",
} as const satisfies SiteConfig;

export const siteUrl = new URL(siteConfig.url);

export const emailHref = `mailto:${siteConfig.email}`;

export const phoneHref = `tel:${siteConfig.phone}`;

export const instagramUrl = `https://instagram.com/${siteConfig.instagramHandle}`;

export const instagramDisplay = `@${siteConfig.instagramHandle}`;
