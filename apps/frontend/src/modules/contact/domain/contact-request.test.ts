import { describe, expect, it } from "vitest";
import { invalidContactFields, type ContactRequest } from "./contact-request";

const today = new Date("2026-12-13T10:00:00Z");

const valid: ContactRequest = {
  name: "Ada",
  surname: "Lovelace",
  email: "ada@example.com",
  country: "CZ",
  language: "cs",
  birthDate: "1990-05-31",
};

describe("invalidContactFields", () => {
  it("finds no invalid field in a complete request", () => {
    expect(invalidContactFields(valid, today)).toEqual([]);
  });

  it("finds the blank fields, in form order", () => {
    const blank: ContactRequest = {
      name: " ",
      surname: "",
      email: "",
      country: "",
      language: "",
      birthDate: "",
    };

    expect(invalidContactFields(blank, today)).toEqual([
      "name",
      "surname",
      "email",
      "country",
      "language",
      "birthDate",
    ]);
  });

  it("finds an email that is not an address", () => {
    expect(invalidContactFields({ ...valid, email: "ada@" }, today)).toEqual([
      "email",
    ]);
  });

  it("finds a country that is not an ISO code", () => {
    expect(invalidContactFields({ ...valid, country: "XX" }, today)).toEqual([
      "country",
    ]);
  });

  it("finds a language that is not a two-letter code", () => {
    expect(
      invalidContactFields({ ...valid, language: "Czech" }, today),
    ).toEqual(["language"]);
  });

  it.each(["2026-12-13", "2030-01-01", "2001-02-30", "31/05/1990"])(
    "finds the birth date %s, which is not a past day",
    (birthDate) => {
      expect(invalidContactFields({ ...valid, birthDate }, today)).toEqual([
        "birthDate",
      ]);
    },
  );
});
