import { describe, expect, it } from "vitest";
import type { ContactRequest } from "../domain/contact-request";
import { createInMemoryContactGateway } from "./in-memory-contact-gateway";

describe("createInMemoryContactGateway", () => {
  it("keeps each request that it sends", async () => {
    const gateway = createInMemoryContactGateway();
    const request: ContactRequest = {
      name: "Ada",
      surname: "Lovelace",
      email: "ada@example.com",
      birthDate: "1990-05-31",
      instagram: "@ada.lovelace",
    };

    await gateway.send(request);

    expect(gateway.sent).toEqual([request]);
  });
});
