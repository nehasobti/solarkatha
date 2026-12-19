import { assertEquals } from "jsr:@std/assert@1";

import { indianMobile, parseDemoRequest } from "../_shared/demo.ts";
import { pushText } from "../_shared/push.ts";

const good = {
  name: " Asha Verma ",
  company: "Verma Solar",
  phone: "+91 98765 43210",
  city: "Kanpur",
  team_size: "1-5",
  consent: true,
  lang: "hi",
};

Deno.test("demo request: cleans a valid form", () => {
  assertEquals(parseDemoRequest(good), {
    ok: {
      name: "Asha Verma",
      company_name: "Verma Solar",
      phone: "9876543210",
      city: "Kanpur",
      team_size: "1-5",
      message: null,
      lang: "hi",
    },
  });
});

Deno.test("demo request: names the invalid field", () => {
  assertEquals(parseDemoRequest({ ...good, name: "" }), { invalid: "name" });
  assertEquals(parseDemoRequest({ ...good, phone: "12345" }), { invalid: "phone" });
  assertEquals(parseDemoRequest({ ...good, consent: "yes" }), { invalid: "consent" });
  assertEquals(parseDemoRequest({ ...good, message: "x".repeat(501) }), { invalid: "message" });
});

Deno.test("indian mobile formats", () => {
  assertEquals(indianMobile("09876543210"), "9876543210");
  assertEquals(indianMobile("919876543210"), "9876543210");
  assertEquals(indianMobile("9198765432"), "9198765432");
  assertEquals(indianMobile("5876543210"), null);
});

Deno.test("demo request push text", () => {
  assertEquals(
    pushText("demo_request", { name: "Asha", company: "Verma Solar", city: "Kanpur", phone: "9876543210" }, "", "en"),
    { title: "New demo request", body: "Asha, Verma Solar, Kanpur, 9876543210" },
  );
});
