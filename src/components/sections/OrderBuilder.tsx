"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, Send } from "lucide-react";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { useOrder, type Experience } from "@/components/providers/OrderProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { varietals, brewMethods, formatCOP, type BrewMethod } from "@/data/varietals";
import { WHATSAPP_NUMBER, OMAKASE_PRICE, DELIVERY_FEE, site } from "@/data/site";

type Method = BrewMethod | "Recomendación del barista";

interface Values {
  name: string;
  experience: Experience | "";
  guests: number;
  address: string;
  varietalId: string;
  method: Method | "";
  notes: string;
}

type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

const EXPERIENCES: { value: Experience; hint: string }[] = [
  { value: "Mesa en barra", hint: "Reserva en la barra de filtrados" },
  { value: "Domicilio", hint: "Salento y alrededores" },
  { value: "Ritual Omakase", hint: `${formatCOP(OMAKASE_PRICE)} por persona` },
];

const METHODS: Method[] = [...brewMethods, "Recomendación del barista"];
const NOTES_MAX = 280;

const initial: Values = { name: "", experience: "", guests: 2, address: "", varietalId: "", method: "", notes: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  const name = v.name.trim();
  if (!name) e.name = "Escribe tu nombre para saber a quién atender.";
  else if (name.length < 3) e.name = "El nombre debe tener al menos 3 letras.";
  else if (!/^[\p{L}\s'.-]+$/u.test(name)) e.name = "Usa sólo letras y espacios.";

  if (!v.experience) e.experience = "Elige cómo quieres vivir el café.";

  if (v.experience === "Domicilio") {
    if (v.address.trim().length < 8) e.address = "Escribe una dirección completa (calle, número y barrio).";
  }
  if (v.guests < 1 || v.guests > 8) e.guests = "Entre 1 y 8.";

  if (v.experience !== "Ritual Omakase") {
    if (!v.varietalId) e.varietalId = "Elige un varietal de la colección.";
    if (!v.method) e.method = "Elige un método de preparación.";
  }
  if (v.notes.length > NOTES_MAX) e.notes = `Máximo ${NOTES_MAX} caracteres.`;
  return e;
}

const FIELD_ORDER: Field[] = ["name", "experience", "address", "guests", "varietalId", "method", "notes"];

export function OrderBuilder() {
  const { prefill } = useOrder();
  const reduce = useReducedMotion();
  const [values, setValues] = useState<Values>(initial);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [code, setCode] = useState("CO-····");
  const [flash, setFlash] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = useMemo(() => validate(values), [values]);
  const isOmakase = values.experience === "Ritual Omakase";
  const isDelivery = values.experience === "Domicilio";
  const varietal = varietals.find((v) => v.id === values.varietalId);

  useEffect(() => {
    setCode(`CO-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  // Aplica lo que llega desde el catálogo, el header o la oferta destacada
  useEffect(() => {
    if (!prefill) return;
    setValues((v) => ({
      ...v,
      ...(prefill.experience ? { experience: prefill.experience } : {}),
      ...(prefill.varietalId ? { varietalId: prefill.varietalId, experience: v.experience === "Ritual Omakase" || !v.experience ? "Mesa en barra" : v.experience } : {}),
      ...(prefill.method ? { method: prefill.method } : {}),
    }));
    setFlash(true);
    const id = window.setTimeout(() => setFlash(false), 1400);
    return () => window.clearTimeout(id);
  }, [prefill]);

  const set = <K extends Field>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setTouched((t) => ({ ...t, [key]: true }));
  };
  const touch = (key: Field) => setTouched((t) => ({ ...t, [key]: true }));
  const show = (key: Field) => (touched[key] ? errors[key] : undefined);

  const total = useMemo(() => {
    if (isOmakase) return OMAKASE_PRICE * values.guests;
    if (!varietal) return 0;
    return varietal.price * values.guests + (isDelivery ? DELIVERY_FEE : 0);
  }, [isOmakase, isDelivery, varietal, values.guests]);

  const buildMessage = () => {
    const lines = [
      `☕ *${site.name} — ${site.tagline}*`,
      `Pedido ${code}`,
      "",
      `*Nombre:* ${values.name.trim()}`,
      `*Experiencia:* ${values.experience}`,
      isDelivery ? `*Dirección:* ${values.address.trim()}` : `*Personas:* ${values.guests}`,
      isDelivery ? `*Unidades:* ${values.guests}` : null,
      isOmakase
        ? "*Varietales:* Selección del barista (3 varietales exóticos)"
        : `*Varietal:* ${varietal?.name ?? ""} — ${varietal?.farm ?? ""}, ${varietal?.department ?? ""} (SCA ${varietal?.sca.toFixed(1) ?? ""})`,
      isOmakase ? null : `*Método:* ${values.method}`,
      values.notes.trim() ? `*Notas:* ${values.notes.trim()}` : null,
      "",
      `*Total estimado:* ${formatCOP(total)}`,
    ];
    return lines.filter((l): l is string => l !== null).join("\n");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid) {
      toast.error("Revisa los campos marcados", { description: errors[firstInvalid] });
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");

    if (!reduce) {
      void confetti({
        particleCount: 70,
        spread: 70,
        startVelocity: 32,
        gravity: 0.9,
        scalar: 0.8,
        ticks: 160,
        origin: { y: 0.75 },
        colors: ["#D4AF37", "#F5E2A1", "#C86D51", "#F4EFE6"],
        disableForReducedMotion: true,
      });
    }
    toast.success("Abrimos WhatsApp con tu pedido", {
      description: `Pedido ${code}. Envía el mensaje para que el equipo lo confirme.`,
    });
  };

  const fieldProps = (key: Field) => ({
    id: `f-${key}`,
    name: key,
    "aria-invalid": show(key) ? true : undefined,
    "aria-describedby": show(key) ? `e-${key}` : undefined,
    onBlur: () => touch(key),
  });

  return (
    <div id="pedido" className="mt-24 scroll-mt-28 outline-none md:mt-32">
      <div className="max-w-2xl">
        <h3 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-light leading-[1.05]">Arma tu pedido o reserva</h3>
        <p className="mt-4 leading-relaxed text-parchment/65">
          Completa los datos y te abrimos WhatsApp con el mensaje listo. Nada se cobra aquí: el equipo confirma
          disponibilidad y forma de pago por chat.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <motion.form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          animate={flash ? { boxShadow: ["0 0 0 0 rgba(212,175,55,0)", "0 0 0 6px rgba(212,175,55,0.35)", "0 0 0 0 rgba(212,175,55,0)"] } : {}}
          transition={{ duration: 1.3 }}
          className="glass space-y-7 rounded-[2rem] p-6 md:p-9 lg:col-span-7"
          aria-label="Formulario de pedido por WhatsApp"
        >
          {/* Nombre */}
          <div>
            <label htmlFor="f-name" className="mb-2 block text-sm font-medium">
              Nombre <span className="text-copper" aria-hidden="true">*</span>
            </label>
            <input
              {...fieldProps("name")}
              type="text"
              autoComplete="name"
              placeholder="¿Cómo te llamas?"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              className="field"
              required
            />
            <FieldError id="e-name" message={show("name")} />
          </div>

          {/* Experiencia */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              Experiencia <span className="text-copper" aria-hidden="true">*</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-describedby={show("experience") ? "e-experience" : undefined}>
              {EXPERIENCES.map((x, i) => {
                const checked = values.experience === x.value;
                return (
                  <label
                    key={x.value}
                    className={`relative cursor-pointer rounded-2xl border px-4 py-3.5 transition-colors ${
                      checked ? "border-gold bg-gold/10" : "border-white/10 bg-obsidian/40 hover:border-white/25"
                    } has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold`}
                  >
                    <input
                      type="radio"
                      name="experience"
                      value={x.value}
                      checked={checked}
                      onChange={() => set("experience", x.value)}
                      onBlur={() => touch("experience")}
                      className="sr-only"
                      id={i === 0 ? "f-experience" : undefined}
                    />
                    <span className="flex items-center justify-between gap-2 font-medium">
                      {x.value}
                      {checked && <Check className="h-4 w-4 text-gold" aria-hidden="true" />}
                    </span>
                    <span className="mt-0.5 block text-xs text-parchment/55">{x.hint}</span>
                  </label>
                );
              })}
            </div>
            <FieldError id="e-experience" message={show("experience")} />
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-[1fr_9rem]">
            <AnimatePresence initial={false} mode="popLayout">
              {isDelivery ? (
                <motion.div key="address" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <label htmlFor="f-address" className="mb-2 block text-sm font-medium">
                    Dirección de entrega <span className="text-copper" aria-hidden="true">*</span>
                  </label>
                  <input
                    {...fieldProps("address")}
                    type="text"
                    autoComplete="street-address"
                    placeholder="Calle, número y barrio"
                    value={values.address}
                    onChange={(e) => set("address", e.target.value)}
                    className="field"
                  />
                  <FieldError id="e-address" message={show("address")} />
                </motion.div>
              ) : (
                <motion.div key="varietal" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <label htmlFor="f-varietalId" className="mb-2 block text-sm font-medium">
                    Varietal {!isOmakase && <span className="text-copper" aria-hidden="true">*</span>}
                  </label>
                  {isOmakase ? (
                    <p className="field text-parchment/70">Selección del barista: 3 varietales exóticos</p>
                  ) : (
                    <VarietalSelect value={values.varietalId} onChange={(v) => set("varietalId", v)} props={fieldProps("varietalId")} />
                  )}
                  <FieldError id="e-varietalId" message={show("varietalId")} />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="f-guests" className="mb-2 block text-sm font-medium">
                {isDelivery ? "Unidades" : "Personas"}
              </label>
              <select
                {...fieldProps("guests")}
                value={values.guests}
                onChange={(e) => set("guests", Number(e.target.value))}
                className="field tabular"
              >
                {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n} className="bg-obsidian">
                    {n}
                  </option>
                ))}
              </select>
              <FieldError id="e-guests" message={show("guests")} />
            </div>
          </div>

          {isDelivery && (
            <div>
              <label htmlFor="f-varietalId" className="mb-2 block text-sm font-medium">
                Varietal <span className="text-copper" aria-hidden="true">*</span>
              </label>
              <VarietalSelect value={values.varietalId} onChange={(v) => set("varietalId", v)} props={fieldProps("varietalId")} />
              <FieldError id="e-varietalId" message={show("varietalId")} />
            </div>
          )}

          {/* Método */}
          {!isOmakase && (
            <fieldset>
              <legend className="mb-3 text-sm font-medium">
                Método de preparación <span className="text-copper" aria-hidden="true">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {METHODS.map((m, i) => {
                  const checked = values.method === m;
                  return (
                    <label
                      key={m}
                      className={`relative cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
                        checked ? "border-copper text-obsidian" : "border-white/12 text-parchment/75 hover:border-white/30"
                      }`}
                    >
                      {checked && (
                        <motion.span layoutId="method-pill" className="absolute inset-0 rounded-full bg-copper" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                      )}
                      <input
                        type="radio"
                        name="method"
                        value={m}
                        checked={checked}
                        onChange={() => set("method", m)}
                        onBlur={() => touch("method")}
                        className="sr-only"
                        id={i === 0 ? "f-method" : undefined}
                      />
                      <span className="relative font-medium">{m}</span>
                    </label>
                  );
                })}
              </div>
              <FieldError id="e-method" message={show("method")} />
            </fieldset>
          )}

          {/* Notas */}
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <label htmlFor="f-notes" className="block text-sm font-medium">
                Notas <span className="font-normal text-parchment/45">(opcional)</span>
              </label>
              <span className={`tabular text-xs ${values.notes.length > NOTES_MAX ? "text-copper" : "text-parchment/45"}`}>
                {values.notes.length}/{NOTES_MAX}
              </span>
            </div>
            <textarea
              {...fieldProps("notes")}
              rows={3}
              placeholder="Alergias, leche vegetal, fecha y hora de la reserva…"
              value={values.notes}
              onChange={(e) => set("notes", e.target.value)}
              className="field resize-none"
            />
            <FieldError id="e-notes" message={show("notes")} />
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-parchment/50">
              Al enviar se abre WhatsApp con tu mensaje.
              <br />
              No guardamos tus datos en ningún servidor.
            </p>
            <MagneticButton type="submit" strength={0.2}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Enviar pedido por WhatsApp
            </MagneticButton>
          </div>
        </motion.form>

        {/* Ticket de laboratorio */}
        <aside className="lg:col-span-5" aria-label="Resumen del pedido">
          <div className="lg:sticky lg:top-28">
            <Ticket
              code={code}
              values={values}
              varietalName={varietal ? `${varietal.name}` : undefined}
              origin={varietal ? `${varietal.farm}, ${varietal.department}` : undefined}
              sca={varietal?.sca}
              total={total}
              isOmakase={isOmakase}
              isDelivery={isDelivery}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function VarietalSelect({
  value,
  onChange,
  props,
}: {
  value: string;
  onChange: (v: string) => void;
  props: Record<string, unknown>;
}) {
  return (
    <select {...props} value={value} onChange={(e) => onChange(e.target.value)} className="field">
      <option value="" className="bg-obsidian">
        Elige un varietal
      </option>
      {varietals.map((v) => (
        <option key={v.id} value={v.id} className="bg-obsidian">
          {v.name} ({v.department}) · {formatCOP(v.price)}
        </option>
      ))}
    </select>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-2 flex items-center gap-1.5 overflow-hidden text-sm text-copper"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function Ticket({
  code,
  values,
  varietalName,
  origin,
  sca,
  total,
  isOmakase,
  isDelivery,
}: {
  code: string;
  values: Values;
  varietalName?: string;
  origin?: string;
  sca?: number;
  total: number;
  isOmakase: boolean;
  isDelivery: boolean;
}) {
  const rows: { label: string; value: string | undefined }[] = [
    { label: "Cliente", value: values.name.trim() || undefined },
    { label: "Experiencia", value: values.experience || undefined },
    isDelivery ? { label: "Entrega", value: values.address.trim() || undefined } : { label: "Personas", value: String(values.guests) },
    { label: "Varietal", value: isOmakase ? "Selección del barista" : varietalName },
    { label: "Origen", value: isOmakase ? "3 fincas de la colección" : origin },
    { label: "Método", value: isOmakase ? "A criterio del barista" : values.method || undefined },
  ];

  return (
    <div
      className="relative rounded-[1.5rem] bg-parchment p-7 text-obsidian shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
      style={{
        maskImage:
          "radial-gradient(circle at 0 62%, transparent 14px, black 15px), radial-gradient(circle at 100% 62%, transparent 14px, black 15px)",
        maskComposite: "intersect",
        WebkitMaskImage:
          "radial-gradient(circle at 0 62%, transparent 14px, black 15px), radial-gradient(circle at 100% 62%, transparent 14px, black 15px)",
        WebkitMaskComposite: "source-in",
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display text-2xl font-semibold leading-none">Cumbre &amp; Oro</p>
          <p className="mt-1 text-xs text-obsidian/55">Ticket de laboratorio</p>
        </div>
        <p className="tabular rounded-md border border-obsidian/20 px-2 py-1 text-xs font-semibold">{code}</p>
      </div>

      <dl className="mt-6 space-y-2.5 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 border-b border-dashed border-obsidian/15 pb-2">
            <dt className="text-obsidian/55">{r.label}</dt>
            <dd className={`truncate text-right font-medium ${r.value ? "" : "text-obsidian/30"}`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={r.value ?? "empty"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="inline-block"
                >
                  {r.value ?? "Pendiente"}
                </motion.span>
              </AnimatePresence>
            </dd>
          </div>
        ))}
      </dl>

      {/* Línea de corte */}
      <div className="my-6 border-t-2 border-dashed border-obsidian/20" aria-hidden="true" />

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-obsidian/55">Puntaje SCA</p>
          <p className="tabular font-display text-4xl leading-none text-[#8a6a1c]">{isOmakase ? "89–91" : sca ? sca.toFixed(1) : "—"}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-obsidian/55">Total estimado{isDelivery ? ", con domicilio" : ""}</p>
          <p className="tabular text-2xl font-bold">{total > 0 ? formatCOP(total) : "—"}</p>
        </div>
      </div>

      {values.notes.trim() && <p className="mt-5 rounded-lg bg-obsidian/5 p-3 text-xs leading-relaxed text-obsidian/70">“{values.notes.trim()}”</p>}

      {/* Código de barras decorativo */}
      <div className="mt-6 flex h-9 items-stretch gap-[2px] opacity-70" aria-hidden="true">
        {Array.from({ length: 46 }, (_, i) => (
          <span key={i} className="bg-obsidian" style={{ width: (i * 7) % 3 === 0 ? 3 : 1 }} />
        ))}
      </div>
    </div>
  );
}
