import React, { useState } from "react";
import { MessageSquare, X } from "lucide-react";

export default function WhatsAppButton() {
  const [showTooltip, setShowTooltip] = useState(true);
  const whatsappNumber = "8801854290006";
  const whatsappMessage = encodeURIComponent("Hello! I need support regarding PTC IELTS.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end group select-none">
      {/* Optional Dismissible Tooltip */}
      {showTooltip && (
        <div className="mb-2 flex items-center gap-2 bg-stone-900/90 text-white dark:bg-stone-800/95 text-xs py-2 px-3.5 rounded-2xl shadow-xl border border-stone-700/50 backdrop-blur-md animate-fade-in transition-all">
          <div className="flex flex-col">
            <span className="font-bold text-[11px] text-emerald-400">PTC IELTS Support</span>
            <span className="text-[10px] text-stone-200">যেকোনো সহায়তার জন্য মেসেজ দিন</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            className="text-stone-400 hover:text-white p-0.5 rounded-full hover:bg-stone-700/50 transition cursor-pointer ml-1"
            title="Close hint"
            aria-label="Close"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact PTC IELTS Support on WhatsApp"
        className="relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-2xl shadow-emerald-500/30 hover:scale-108 active:scale-95 transition-all duration-300 group cursor-pointer"
      >
        {/* Subtle glowing ring background */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping opacity-75 pointer-events-none" />

        {/* Official WhatsApp SVG Logo */}
        <svg
          className="w-8 h-8 fill-current relative z-10 drop-shadow-xs"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.573-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.99c-.002 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
        </svg>

        {/* Hover label badge */}
        <span className="absolute right-16 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-stone-900 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg shadow-lg whitespace-nowrap pointer-events-none">
          WhatsApp Support (01854290006)
        </span>
      </a>
    </div>
  );
}
