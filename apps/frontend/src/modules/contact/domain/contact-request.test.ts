import { describe, expect, it } from "vitest";
import { invalidContactFields, type ContactRequest } from "./contact-request";

const valid: ContactRequest = {
  name: "Ada",
  email: "ada@example.com",
  message: "How do I join the course?",
};

describe("invalidContactFields", () => {
  it("finds no invalid field in a complete request", () => {
    expect(invalidContactFields(valid)).toEqual([]);
  });

  it("finds the blank fields, in form order", () => {
    expect(
      invalidContactFields({ name: " ", email: "", message: "\n" }),
    ).toEqual(["name", "email", "message"]);
  });

  it("finds an email that is not an address", () => {
    expect(invalidContactFields({ ...valid, email: "ada@" })).toEqual([
      "email",
    ]);
  });
});
