// "Book a demo" form: validation (no network).

export interface DemoRequest {
  name: string;
  company_name: string;
  phone: string;
  city: string;
  team_size: string | null;
  message: string | null;
  lang: "en" | "hi";
}

const TEAM_SIZES = ["1-5", "6-20", "21+"];

const clean = (v: unknown) =>
  // deno-lint-ignore no-control-regex
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim() : "";

/** 10-digit Indian mobile number; accepts +91, 0 and spaces. */
export function indianMobile(v: unknown): string | null {
  const digits = clean(v).replace(/\D/g, "").replace(/^(?:91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** The cleaned request, or the name of the first invalid field. */
export function parseDemoRequest(
  body: Record<string, unknown>,
): { ok: DemoRequest } | { invalid: string } {
  const text = (key: string, max: number) => {
    const v = clean(body[key]);
    return v.length >= 2 && v.length <= max ? v : null;
  };
  const name = text("name", 80);
  if (!name) return { invalid: "name" };
  const company_name = text("company", 120);
  if (!company_name) return { invalid: "company" };
  const phone = indianMobile(body.phone);
  if (!phone) return { invalid: "phone" };
  const city = text("city", 80);
  if (!city) return { invalid: "city" };
  if (body.consent !== true) return { invalid: "consent" };
  const message = clean(body.message);
  if (message.length > 500) return { invalid: "message" };
  return {
    ok: {
      name,
      company_name,
      phone,
      city,
      team_size: TEAM_SIZES.includes(String(body.team_size)) ? String(body.team_size) : null,
      message: message || null,
      lang: body.lang === "hi" ? "hi" : "en",
    },
  };
}
