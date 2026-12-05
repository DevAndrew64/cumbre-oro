import { Phone, Clock, MapPin, Mail, ExternalLink } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { OrderBuilder } from "@/components/sections/OrderBuilder";
import { site } from "@/data/site";

function StylizedMap() {
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-emerald-deep">
      <svg viewBox="0 0 480 340" className="h-full w-full" role="img" aria-label={`Mapa ilustrado de Salento con la ubicación de ${site.name} sobre la Calle Real`}>
        <defs>
          <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="rgb(255 255 255 / 0.035)" />
          </pattern>
          <radialGradient id="map-glow">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="480" height="340" fill="url(#map-grid)" />
        {/* Curvas de nivel */}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${-20 + i * 8} ${70 + i * 22} C 120 ${20 + i * 26}, 220 ${110 + i * 18}, 500 ${40 + i * 24}`}
            fill="none"
            stroke="rgb(212 175 55 / 0.07)"
          />
        ))}
        {/* Río Quindío */}
        <path d="M-10 300 C 90 270, 140 320, 240 290 S 400 250, 490 280" fill="none" stroke="#1d5a45" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        {/* Calles */}
        <g stroke="rgb(244 239 230 / 0.16)" strokeWidth="2" strokeLinecap="round">
          <path d="M40 120 L 440 150" />
          <path d="M30 190 L 450 210" />
          <path d="M120 40 L 150 280" />
          <path d="M230 30 L 250 290" />
          <path d="M340 40 L 360 270" />
        </g>
        {/* Calle Real resaltada */}
        <path d="M150 170 L 340 182" stroke="#d4af37" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" />
        {/* Plaza */}
        <rect x="160" y="128" width="62" height="42" rx="6" fill="rgb(29 90 69 / 0.6)" stroke="rgb(255 255 255 / 0.08)" />
        <text x="191" y="153" textAnchor="middle" className="fill-parchment/45 text-[9px]">
          Plaza de Bolívar
        </text>
        <text x="300" y="199" className="fill-gold/70 text-[9px] italic">
          Calle Real
        </text>
        {/* Mirador */}
        <circle cx="392" cy="96" r="4" fill="none" stroke="rgb(244 239 230 / 0.4)" />
        <text x="400" y="88" className="fill-parchment/40 text-[9px]">
          Mirador
        </text>
        <text x="40" y="318" className="fill-parchment/30 text-[9px] italic">
          Río Quindío
        </text>
        {/* Pin */}
        <circle cx="280" cy="178" r="46" fill="url(#map-glow)" />
        <circle cx="280" cy="178" r="10" fill="none" stroke="#d4af37" strokeOpacity="0.6">
          <animate attributeName="r" values="8;26" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.7;0" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <path d="M280 182 C 270 168, 266 160, 266 154 a14 14 0 0 1 28 0 c0 6 -4 14 -14 28z" fill="#d4af37" />
        <circle cx="280" cy="154" r="5" fill="#080a09" />
      </svg>
      <a
        href="https://www.google.com/maps/search/?api=1&query=Salento%2C%20Quind%C3%ADo%2C%20Colombia"
        target="_blank"
        rel="noopener noreferrer"
        className="glass absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors hover:text-gold"
      >
        Abrir en Google Maps
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contact-title" className="relative py-28 outline-none md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="mb-5 text-sm text-gold">Visítanos</p>
            <h2 id="contact-title" className="font-display text-[clamp(2.4rem,4.8vw,4.2rem)] font-light leading-[1.02]">
              A diez minutos del Valle de Cocora.
            </h2>

            <ul className="mt-10 space-y-6">
              <li className="flex gap-4">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-medium">{site.address}</p>
                  <p className="text-sm text-parchment/55">{site.addressNote}</p>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <a href={site.phoneHref} className="tabular font-medium underline-offset-4 hover:text-gold hover:underline">
                    {site.phoneDisplay}
                  </a>
                  <p className="text-sm text-parchment/55">Llamadas y WhatsApp</p>
                </div>
              </li>
              <li className="flex gap-4">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <a href={`mailto:${site.email}`} className="font-medium underline-offset-4 hover:text-gold hover:underline">
                  {site.email}
                </a>
              </li>
              <li className="flex gap-4">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <dl className="tabular grid flex-1 grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[0.95rem]">
                  {site.hours.map((h) => (
                    <div key={h.days} className="contents">
                      <dt className="text-parchment/60">{h.days}</dt>
                      <dd className="font-medium">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            </ul>

            <ul className="mt-10 flex flex-wrap gap-3" aria-label="Redes sociales">
              {site.social.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm transition-colors hover:border-gold hover:text-gold"
                    aria-label={`${s.name}: ${s.handle}`}
                  >
                    <SocialIcon name={s.name} />
                    {s.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-h-[340px] lg:col-span-7">
            <StylizedMap />
          </div>
        </div>

        <OrderBuilder />
      </div>
    </section>
  );
}
