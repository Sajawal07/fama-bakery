import type { ReactNode } from "react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { business } from "@/config/bakery.config";
import { formatPhone } from "@/lib/format";
import { generalEnquiry } from "@/lib/whatsapp";
import { NAV_LINKS } from "./Header";
import { Wordmark } from "./Wordmark";

const SOCIALS = [
  { name: "Instagram", href: business.social.instagram, icon: InstagramIcon },
  { name: "Facebook", href: business.social.facebook, icon: FacebookIcon },
  { name: "TikTok", href: business.social.tiktok, icon: TikTokIcon },
].filter((social) => social.href);

const link = "inline-block py-1.5 transition-colors hover:text-gold";

export function Footer() {
  return (
    <footer id="footer" className="overflow-hidden bg-chocolate text-malai">
      <div className="mx-auto max-w-[96rem] px-5 pb-8 pt-16 sm:px-8 sm:pt-20 lg:px-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] md:gap-12">
          <p className="col-span-2 max-w-[17ch] md:col-span-1 font-display text-[2.4rem] leading-[1.08]">{business.tagline}</p>

          <Column title="Explore">
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className={link}>
                  {label}
                </a>
              </li>
            ))}
          </Column>

          {SOCIALS.length > 0 && (
            <Column title="Follow us">
              {SOCIALS.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-3`}>
                    <Icon className="size-[1.15rem]" />
                    {name}
                  </a>
                </li>
              ))}
            </Column>
          )}

          <Column title="Order" className="max-md:col-span-2">
            <li>
              <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-3`}>
                <WhatsAppIcon className="size-[1.15rem] text-[#3ddc74]" />
                {formatPhone(business.whatsappNumber)}
              </a>
            </li>
            <li className="py-1.5 text-malai/85">{business.hours}</li>
            <li>
              <a href="#order" className={link}>
                Open the order slip
              </a>
            </li>
          </Column>
        </div>
      </div>

      <div aria-hidden className="mx-auto max-w-[104rem] overflow-hidden px-3 text-center text-caramel sm:px-6">
        <Wordmark className="text-[min(13.3vw,14.6rem)] !leading-[1.28] tracking-[-0.015em]" />
      </div>

      <div className="border-t border-malai/15">
        <p className="mx-auto flex max-w-[96rem] flex-wrap justify-between gap-x-8 gap-y-1 px-5 py-6 text-malai/80 sm:px-8 lg:px-14">
          <span>
            © {new Date().getFullYear()} {business.name}
          </span>
          <span>Baked at home in {business.country}</span>
        </p>
      </div>
    </footer>
  );
}

const Column = ({ title, children, className }: { title: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <h2 className="mb-3 !font-sans text-base font-medium text-gold">{title}</h2>
    <ul className="text-lg leading-snug">{children}</ul>
  </div>
);
