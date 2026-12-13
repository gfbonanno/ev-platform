import { Logger } from '@nestjs/common';
import { FIXED_ID } from '@test/fixtures/index.js';
import type { SendContactRequestEmailUseCase } from '../application/send-contact-request-email.use-case.js';
import { ContactRequestCreatedEvent } from '../domain/contact-request-created.event.js';
import { ContactRequestCreatedListener } from './contact-request-created.listener.js';

function aSendEmailUseCaseMock() {
  const execute = vi.fn<SendContactRequestEmailUseCase['execute']>(
    async () => ({ outcome: 'sent' }),
  );
  return {
    execute,
    useCase: { execute } as unknown as SendContactRequestEmailUseCase,
  };
}

describe('ContactRequestCreatedListener', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    error = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given a ContactRequestCreatedEvent, when it is handled, should send the email for that request', async () => {
    const { execute, useCase } = aSendEmailUseCaseMock();

    await new ContactRequestCreatedListener(useCase).handle(
      new ContactRequestCreatedEvent(FIXED_ID),
    );

    expect(execute).toHaveBeenCalledWith(FIXED_ID);
    expect(warn).not.toHaveBeenCalled();
  });

  it('given the email fails, when the event is handled, should log a warning with the error', async () => {
    const { execute, useCase } = aSendEmailUseCaseMock();
    execute.mockResolvedValue({ outcome: 'failed', error: 'ECONNREFUSED' });

    await new ContactRequestCreatedListener(useCase).handle(
      new ContactRequestCreatedEvent(FIXED_ID),
    );

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ECONNREFUSED'));
  });

  it('given the use case throws, when the event is handled, should log the error and not throw', async () => {
    const { execute, useCase } = aSendEmailUseCaseMock();
    execute.mockRejectedValue(new Error('database down'));

    await expect(
      new ContactRequestCreatedListener(useCase).handle(
        new ContactRequestCreatedEvent(FIXED_ID),
      ),
    ).resolves.toBeUndefined();

    expect(error).toHaveBeenCalled();
  });
});
