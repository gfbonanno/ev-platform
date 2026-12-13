import { describe, expect, it } from "vitest";
import { createInMemoryContactGateway } from "./in-memory-contact-gateway";

describe("createInMemoryContactGateway", () => {
  it("keeps each request that it sends", async () => {
    const gateway = createInMemoryContactGateway();
    const request = { name: "Ada", email: "ada@example.com", message: "Hi" };

    await gateway.send(request);

    expect(gateway.sent).toEqual([request]);
  });
});
