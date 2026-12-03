import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL } from "../site-config";
import { Arrow } from "../components/ui/primitives";
import type { ContactResult } from "./api";
import { CheckField, SelectField, TextArea, TextField } from "./FormFields";
import { useSendContact } from "./hooks";
import { EMPTY_CONTACT, SUBJECTS, contactSchema, type ContactValues, type Subject } from "./schema";

type Errors = Partial<Record<keyof ContactValues, string>>;

function validate(values: ContactValues): Errors {
  const result = contactSchema.safeParse(values);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactValues | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

const ORDER: (keyof ContactValues)[] = [
  "subject",
  "name",
  "business",
  "email",
  "phone",
  "city",
  "pos",
  "message",
  "consent",
];

export function ContactForm({
  variant,
  initialSubject = "vraag",
}: {
  variant: "demo" | "contact";
  initialSubject?: Subject | undefined;
}) {
  const [values, setValues] = useState<ContactValues>({
    subject: variant === "demo" ? "demo" : initialSubject,
    ...EMPTY_CONTACT,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const send = useSendContact();
  const id = (field: keyof ContactValues) => `${variant}-${field}`;
  const isDemo = values.subject === "demo";

  const set = <K extends keyof ContactValues>(key: K, value: ContactValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (tried) setErrors(validate(next));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const found = validate(values);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }
    send.mutate(values, {
      onSuccess: (result) => {
        if (result.channel === "mail") window.location.href = result.href;
      },
    });
  };

  if (send.isSuccess)
    return <SentPanel result={send.data} name={values.name} email={values.email} />;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2"
      aria-label={variant === "demo" ? "Demo aanvragen" : "Contactformulier"}
    >
      {variant === "contact" && (
        <SelectField
          id={id("subject")}
          label="Waarover gaat het?"
          value={values.subject}
          className="sm:col-span-2"
          onChange={(e) => set("subject", e.target.value as Subject)}
        >
          {SUBJECTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </SelectField>
      )}
      <TextField
        id={id("name")}
        label="Naam"
        autoComplete="name"
        value={values.name}
        error={errors.name}
        onChange={(e) => set("name", e.target.value)}
      />
      <TextField
        id={id("business")}
        label="Naam van je zaak"
        autoComplete="organization"
        optional={!isDemo}
        value={values.business}
        error={errors.business}
        onChange={(e) => set("business", e.target.value)}
      />
      <TextField
        id={id("email")}
        label="E-mailadres"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={values.email}
        error={errors.email}
        onChange={(e) => set("email", e.target.value)}
      />
      <TextField
        id={id("phone")}
        label="Telefoon"
        type="tel"
        autoComplete="tel"
        optional
        value={values.phone}
        error={errors.phone}
        onChange={(e) => set("phone", e.target.value)}
      />
      {variant === "demo" && (
        <>
          <TextField
            id={id("city")}
            label="Gemeente"
            autoComplete="address-level2"
            optional
            value={values.city}
            error={errors.city}
            onChange={(e) => set("city", e.target.value)}
          />
          <TextField
            id={id("pos")}
            label="Kassasysteem"
            optional
            hint="Zo kijken we vooraf na of het kan aansluiten."
            value={values.pos}
            error={errors.pos}
            onChange={(e) => set("pos", e.target.value)}
          />
        </>
      )}
      <TextArea
        id={id("message")}
        label={isDemo ? "Iets dat we vooraf moeten weten" : "Je vraag of bericht"}
        optional={isDemo}
        className="sm:col-span-2"
        value={values.message}
        error={errors.message}
        onChange={(e) => set("message", e.target.value)}
      />
      {/* honeypot: hidden from people and screen readers */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Laat dit veld leeg</label>
        <input
          id={id("website")}
          tabIndex={-1}
          autoComplete="off"
          value={values.website ?? ""}
          onChange={(e) => set("website", e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <CheckField
          id={id("consent")}
          checked={values.consent}
          error={errors.consent}
          onChange={(v) => set("consent", v)}
        >
          Table ReFit mag mijn gegevens gebruiken om mijn aanvraag te beantwoorden. Meer in de{" "}
          <Link to="/privacy" className="font-semibold underline underline-offset-2">
            privacyverklaring
          </Link>
          .
        </CheckField>
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
        <button
          type="submit"
          disabled={send.isPending}
          className="site-btn site-btn--primary w-full disabled:opacity-60 sm:w-auto"
        >
          {send.isPending
            ? "Bezig met versturen…"
            : variant === "demo"
              ? "Demo aanvragen"
              : "Bericht versturen"}
          {!send.isPending && <Arrow />}
        </button>
        <p className="text-sm text-site-muted">We antwoorden per e-mail.</p>
      </div>
      {send.isError && (
        <p role="alert" className="text-sm font-medium text-brand-strong sm:col-span-2">
          Versturen lukte niet. Probeer het opnieuw of mail naar{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      )}
    </form>
  );
}

function SentPanel({
  result,
  name,
  email,
}: {
  result: ContactResult;
  name: string;
  email: string;
}) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return (
    <div role="status" className="rounded-[20px] bg-background p-8 ring-1 ring-site-line">
      {result.channel === "form" ? (
        <>
          <p className="t-h3">Bedankt, {first}. Je bericht is verstuurd.</p>
          <p className="mt-3 text-base text-site-muted">We antwoorden per e-mail op {email}.</p>
        </>
      ) : (
        <>
          <p className="t-h3">Je e-mailprogramma opent met je bericht.</p>
          <p className="mt-3 text-base text-site-muted">
            Verstuur het daar om het bij ons te krijgen. Opende er niets? Mail dan rechtstreeks naar{" "}
            <a
              href={result.href}
              className="font-semibold text-foreground underline underline-offset-2"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </>
      )}
    </div>
  );
}
