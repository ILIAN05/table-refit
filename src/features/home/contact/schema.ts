import { z } from "zod";

export const SUBJECTS = [
  { value: "demo", label: "Demo aanvragen" },
  { value: "pilot", label: "Meedoen aan de pilot" },
  { value: "vraag", label: "Vraag over Table ReFit" },
  { value: "beurs", label: "Afspraak op de STEP UP Fair" },
  { value: "anders", label: "Iets anders" },
] as const;

export type Subject = (typeof SUBJECTS)[number]["value"];
const SUBJECT_VALUES = SUBJECTS.map((s) => s.value) as [Subject, ...Subject[]];

export function isSubject(value: unknown): value is Subject {
  return typeof value === "string" && (SUBJECT_VALUES as string[]).includes(value);
}

export function subjectLabel(value: Subject): string {
  return SUBJECTS.find((s) => s.value === value)?.label ?? value;
}

const optionalText = (max: number) => z.string().trim().max(max, `Gebruik maximaal ${max} tekens.`);

export const contactSchema = z
  .object({
    subject: z.enum(SUBJECT_VALUES),
    name: z.string().trim().min(2, "Vul je naam in.").max(100, "Gebruik maximaal 100 tekens."),
    business: optionalText(120),
    email: z
      .string()
      .trim()
      .min(1, "Vul je e-mailadres in.")
      .email("Vul een geldig e-mailadres in.")
      .max(160),
    phone: optionalText(40).regex(
      /^[0-9+()./\s-]*$/,
      "Gebruik alleen cijfers, spaties en + ( ) . / -",
    ),
    city: optionalText(80),
    pos: optionalText(80),
    message: optionalText(2000),
    consent: z.boolean().refine((v) => v, "Duid aan dat we je gegevens hiervoor mogen gebruiken."),
    // honeypot: people never see or fill this field
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.subject === "demo" && v.business.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["business"],
        message: "Vul de naam van je zaak in.",
      });
    }
    if (v.subject !== "demo" && v.message.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["message"],
        message: "Schrijf je vraag in minstens tien tekens.",
      });
    }
  });

export type ContactValues = z.infer<typeof contactSchema>;

export const EMPTY_CONTACT: Omit<ContactValues, "subject"> = {
  name: "",
  business: "",
  email: "",
  phone: "",
  city: "",
  pos: "",
  message: "",
  consent: false,
  website: "",
};
