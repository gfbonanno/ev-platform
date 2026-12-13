import { describe, expect, it } from "vitest";
import type { ContactGateway } from "../domain/contact-gateway";
import type { ContactRequest } from "../domain/contact-request";
import {
  InvalidContactRequestError,
  sendContactRequest,
} from "./send-contact-request";

function recordingGateway() {
  const sent: ContactRequest[] = [];
  const gateway: ContactGateway = {
    send: async (request) => {
      sent.push(request);
    },
  };
  return { gateway, sent };
}

describe("sendContactRequest", () => {
  it("sends the request without the spaces around each field", async () => {
    const { gateway, sent } = recordingGateway();

    await sendContactRequest(gateway, {
      name: "  Ada ",
      email: " ada@example.com ",
      message: " Hello \n",
    });

    expect(sent).toEqual([
      { name: "Ada", email: "ada@example.com", message: "Hello" },
    ]);
  });

  it("rejects an invalid request with its fields and sends nothing", async () => {
    const { gateway, sent } = recordingGateway();

    const sending = sendContactRequest(gateway, {
      name: "Ada",
      email: "not an email",
      message: "",
    });

    await expect(sending).rejects.toThrow(InvalidContactRequestError);
    await expect(sending).rejects.toMatchObject({
      fields: ["email", "message"],
    });
    expect(sent).toEqual([]);
  });
});
