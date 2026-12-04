// Reusable Inline SVG Artwork Library for Kaam Wale Bhaiya
window.kwbSvgIcons = {
  getApplianceSvg(id) {
    const svgs = {
      'srv-appliance-ac': `<svg viewBox="0 0 120 80" width="104" height="72" fill="none">
        <rect x="10" y="10" width="100" height="32" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
        <line x1="20" y1="32" x2="100" y2="32" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
        <circle cx="92" cy="21" r="3" fill="#3B82F6"/>
        <rect x="65" y="46" width="46" height="28" rx="4" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="82" cy="60" r="9" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/>
        <path d="M82 53v14M75 60h14" stroke="#64748B" stroke-width="1.5"/>
      </svg>`,
      'srv-appliance-fridge': `<svg viewBox="0 0 80 90" width="66" height="78" fill="none">
        <rect x="16" y="6" width="48" height="78" rx="6" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
        <line x1="40" y1="6" x2="40" y2="84" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="16" y1="36" x2="64" y2="36" stroke="#94A3B8" stroke-width="2"/>
        <rect x="34" y="18" width="3" height="12" rx="1.5" fill="#475569"/>
        <rect x="43" y="18" width="3" height="12" rx="1.5" fill="#475569"/>
        <rect x="34" y="44" width="3" height="18" rx="1.5" fill="#475569"/>
        <rect x="43" y="44" width="3" height="18" rx="1.5" fill="#475569"/>
      </svg>`,
      'srv-appliance-washing-machine': `<svg viewBox="0 0 90 90" width="72" height="76" fill="none">
        <rect x="14" y="8" width="62" height="74" rx="7" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <line x1="14" y1="24" x2="76" y2="24" stroke="#CBD5E1" stroke-width="2"/>
        <rect x="22" y="13" width="14" height="6" rx="2" fill="#3B82F6"/>
        <circle cx="62" cy="16" r="4" fill="#64748B"/>
        <circle cx="45" cy="52" r="20" fill="#EFF6FF" stroke="#64748B" stroke-width="3"/>
        <circle cx="45" cy="52" r="13" fill="#BFDBFE"/>
        <path d="M34 54c4-5 10 5 22 0" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      'srv-appliance-geyser': `<svg viewBox="0 0 80 90" width="64" height="76" fill="none">
        <rect x="20" y="8" width="40" height="64" rx="14" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <rect x="20" y="18" width="40" height="8" fill="#F59E0B" opacity="0.25"/>
        <circle cx="40" cy="48" r="7" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
        <path d="M40 44v4l2 2" stroke="#D97706" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="30" y1="72" x2="30" y2="84" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>
        <line x1="50" y1="72" x2="50" y2="84" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      'srv-appliance-chimney': `<svg viewBox="0 0 110 80" width="90" height="70" fill="none">
        <rect x="40" y="6" width="30" height="36" fill="#334155" rx="2"/>
        <path d="M12 62 L38 40 L72 40 L98 62 Z" fill="#1E293B"/>
        <rect x="12" y="62" width="86" height="9" rx="2" fill="#0F172A"/>
        <circle cx="46" cy="66.5" r="2" fill="#38BDF8"/>
        <circle cx="55" cy="66.5" r="2" fill="#38BDF8"/>
        <circle cx="64" cy="66.5" r="2" fill="#38BDF8"/>
      </svg>`,
      'srv-appliance-microwave': `<svg viewBox="0 0 110 80" width="92" height="68" fill="none">
        <rect x="10" y="14" width="90" height="54" rx="6" fill="#1E293B" stroke="#475569" stroke-width="2"/>
        <rect x="18" y="22" width="54" height="38" rx="3" fill="#0F172A" stroke="#64748B" stroke-width="1.5"/>
        <rect x="78" y="22" width="14" height="10" rx="2" fill="#38BDF8"/>
        <circle cx="85" cy="44" r="5" fill="#94A3B8"/>
        <line x1="28" y1="48" x2="62" y2="48" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      'srv-appliance-water-purifier': `<svg viewBox="0 0 80 90" width="66" height="76" fill="none">
        <rect x="20" y="8" width="40" height="70" rx="8" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <rect x="24" y="14" width="32" height="34" rx="4" fill="#DBEAFE"/>
        <path d="M40 22 C40 22 48 31 48 36 C48 40.4 44.4 44 40 44 C35.6 44 32 40.4 32 36 C32 31 40 22 40 22 Z" fill="#2563EB"/>
        <rect x="35" y="54" width="10" height="12" rx="2" fill="#1E293B"/>
        <circle cx="40" cy="69" r="3" fill="#38BDF8"/>
      </svg>`,
      'srv-appliance-fan': `<svg viewBox="0 0 110 80" width="92" height="70" fill="none">
        <rect x="52" y="4" width="6" height="22" fill="#64748B"/>
        <circle cx="55" cy="34" r="10" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <path d="M45 34 L12 28 C8 27 8 37 14 38 L45 36 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8"/>
        <path d="M65 34 L98 28 C102 27 102 37 96 38 L65 36 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8"/>
        <path d="M52 44 L44 70 C43 74 53 75 55 70 L58 44 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8"/>
      </svg>`,
      'srv-appliance-cooler': `<svg viewBox="0 0 90 90" width="74" height="76" fill="none">
        <rect x="18" y="10" width="54" height="70" rx="6" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <circle cx="45" cy="38" r="18" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
        <circle cx="45" cy="38" r="5" fill="#0D2B5B"/>
        <path d="M45 23v30M30 38h30" stroke="#64748B" stroke-width="2"/>
        <rect x="26" y="62" width="38" height="10" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.2"/>
      </svg>`
    };
    return svgs[id] || svgs['srv-appliance-ac'];
  },

  getCabSvg(catId) {
    const svgs = {
      'cab-autorickshaw': `<svg viewBox="0 0 110 72" width="96" height="62" fill="none">
        <path d="M22 52 L22 24 C22 16 32 12 48 12 L78 12 L88 32 L88 52 Z" fill="#1E293B"/>
        <path d="M26 24 L46 16 L46 34 L26 34 Z" fill="#BAE6FD"/>
        <path d="M52 16 L76 16 L83 34 L52 34 Z" fill="#FBBF24"/>
        <rect x="20" y="34" width="70" height="18" rx="4" fill="#FBBF24"/>
        <circle cx="32" cy="54" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="78" cy="54" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </svg>`,
      'cab-5seater': `<svg viewBox="0 0 120 70" width="102" height="60" fill="none">
        <path d="M16 48 L22 32 L38 18 L78 18 L96 32 L106 36 L106 48 Z" fill="#F8FAFC" stroke="#475569" stroke-width="2"/>
        <path d="M40 22 L58 22 L58 32 L28 32 Z" fill="#BAE6FD"/>
        <path d="M62 22 L76 22 L90 32 L62 32 Z" fill="#BAE6FD"/>
        <circle cx="32" cy="50" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="88" cy="50" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <rect x="48" y="12" width="22" height="6" rx="2" fill="#FBBF24"/>
      </svg>`,
      'cab-7seater': `<svg viewBox="0 0 126 72" width="106" height="62" fill="none">
        <path d="M12 50 L16 26 L32 16 L94 16 L108 32 L114 38 L114 50 Z" fill="#E2E8F0" stroke="#334155" stroke-width="2"/>
        <path d="M34 20 L56 20 L56 32 L22 32 Z" fill="#93C5FD"/>
        <path d="M60 20 L88 20 L102 32 L60 32 Z" fill="#93C5FD"/>
        <circle cx="32" cy="52" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="94" cy="52" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </svg>`,
      'cab-9seater': `<svg viewBox="0 0 128 72" width="106" height="62" fill="none">
        <path d="M10 50 L14 20 L98 20 L114 34 L118 50 Z" fill="#334155" stroke="#0F172A" stroke-width="2"/>
        <rect x="20" y="25" width="22" height="12" rx="2" fill="#BAE6FD"/>
        <rect x="46" y="25" width="22" height="12" rx="2" fill="#BAE6FD"/>
        <path d="M72 25 L96 25 L108 36 L72 36 Z" fill="#BAE6FD"/>
        <circle cx="32" cy="52" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="96" cy="52" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </svg>`,
      'cab-traveller': `<svg viewBox="0 0 134 74" width="112" height="64" fill="none">
        <path d="M8 52 L12 14 L106 14 L122 34 L126 52 Z" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <rect x="18" y="20" width="18" height="14" rx="2" fill="#93C5FD"/>
        <rect x="40" y="20" width="18" height="14" rx="2" fill="#93C5FD"/>
        <rect x="62" y="20" width="18" height="14" rx="2" fill="#93C5FD"/>
        <path d="M84 20 L104 20 L116 34 L84 34 Z" fill="#93C5FD"/>
        <rect x="10" y="38" width="114" height="4" fill="#1D4ED8"/>
        <circle cx="32" cy="54" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="100" cy="54" r="10" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </svg>`
    };
    return svgs[catId] || svgs['cab-5seater'];
  }
};
