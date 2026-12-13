import { describe, expect, it } from "vitest";
import type { ContactGateway } from "../domain/contact-gateway";
import type { ContactRequest } from "../domain/contact-request";
import {
  InvalidContactRequestError,
  sendContactRequest,
} from "./send-contact-request";

const today = new Date("2026-12-13T10:00:00Z");

const request: ContactRequest = {
  name: "Ada",
  surname: "Lovelace",
  email: "ada@example.com",
  country: "CZ",
  language: "cs",
  birthDate: "1990-05-31",
};

function recordingGateway() {
  const sent: ContactRequest[] = [];
  const gateway: ContactGateway = {
    send: async (sentRequest) => {
      sent.push(sentRequest);
    },
  };
  return { gateway, sent };
}

describe("sendContactRequest", () => {
  it("sends the request without the spaces around each field", async () => {
    const { gateway, sent } = recordingGateway();

    await sendContactRequest(
      gateway,
      { ...request, name: "  Ada ", surname: " Lovelace", email: " ada@example.com " },
      today,
    );

    expect(sent).toEqual([request]);
  });

  it("rejects an invalid request with its fields and sends nothing", async () => {
    const { gateway, sent } = recordingGateway();

    const sending = sendContactRequest(
      gateway,
      { ...request, email: "not an email", birthDate: "2030-01-01" },
      today,
    );

    await expect(sending).rejects.toThrow(InvalidContactRequestError);
    await expect(sending).rejects.toMatchObject({
      fields: ["email", "birthDate"],
    });
    expect(sent).toEqual([]);
  });
});
