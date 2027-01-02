import { AGENCY } from "@/lib/constants";
import WhatsAppIcon from "@/components/ui/whatsapp-icon";

/** Keep the contact link in normal flow on phones so it cannot cover controls. */
export default function FloatingWhatsApp() {
  const message = encodeURIComponent(
    "Hi — I'd like to know what AI could take off my plate.",
  );

  return (
    <a
      href={`${AGENCY.whatsapp.url}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Message us on ${AGENCY.whatsapp.label}`}
      className="site-whatsapp group mx-auto my-5 flex w-fit sm:fixed sm:bottom-5 sm:z-40 sm:my-0 h-14 items-center border border-[#1ebe57]/40 bg-[#25D366] px-4 text-[var(--home-ink)] transition-colors duration-300 hover:bg-[#1ebe57] focus-visible:outline-offset-2 sm:right-6"
    >
      <WhatsAppIcon className="size-6 shrink-0" />
      <span className="max-w-full pl-3 sm:max-w-0 sm:pl-0 group-hover:pl-3 group-focus-visible:pl-3 overflow-hidden whitespace-nowrap text-sm font-semibold sm:opacity-0 transition-all duration-300 group-hover:max-w-[10rem] group-hover:opacity-100 group-focus-visible:max-w-[10rem] group-focus-visible:opacity-100 sm:inline">
        Chat on WhatsApp
      </span>
    </a>
  );
}
