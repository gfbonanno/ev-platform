import {
  aContactRequest,
  aContactRequestNotifierMock,
  aContactRequestRepositoryMock,
  ContactRequestNotifierMock,
  ContactRequestRepositoryMock,
  FIXED_ID,
} from '@test/fixtures/index.js';
import { SendContactRequestEmailUseCase } from './send-contact-request-email.use-case.js';

describe('SendContactRequestEmailUseCase', () => {
  let repository: ContactRequestRepositoryMock;
  let notifier: ContactRequestNotifierMock;
  let useCase: SendContactRequestEmailUseCase;

  beforeEach(() => {
    repository = aContactRequestRepositoryMock();
    notifier = aContactRequestNotifierMock();
    useCase = new SendContactRequestEmailUseCase(repository, notifier);
  });

  it('given a pending request, when the email is accepted, should save it as sent', async () => {
    const request = aContactRequest();
    repository.findById.mockResolvedValue(request);

    const result = await useCase.execute(FIXED_ID);

    expect(result).toEqual({ outcome: 'sent' });
    expect(notifier.notifyTeam).toHaveBeenCalledWith(request);
    expect(repository.save.mock.calls[0][0].status).toBe('sent');
  });

  it('given a pending request, when the email fails, should save it as failed, return the error and not throw', async () => {
    repository.findById.mockResolvedValue(aContactRequest());
    notifier.notifyTeam.mockRejectedValue(
      new Error('connect ECONNREFUSED 127.0.0.1:1026'),
    );

    const result = await useCase.execute(FIXED_ID);

    expect(result).toEqual({
      outcome: 'failed',
      error: 'connect ECONNREFUSED 127.0.0.1:1026',
    });
    expect(repository.save.mock.calls[0][0].status).toBe('failed');
  });

  it('given the notifier rejects with a value that is not an Error, when the email fails, should return it as text', async () => {
    repository.findById.mockResolvedValue(aContactRequest());
    notifier.notifyTeam.mockRejectedValue('421 busy');

    const result = await useCase.execute(FIXED_ID);

    expect(result).toEqual({ outcome: 'failed', error: '421 busy' });
  });

  it('given a failed request, when the email is accepted, should save it as sent', async () => {
    repository.findById.mockResolvedValue(
      aContactRequest({ status: 'failed' }),
    );

    const result = await useCase.execute(FIXED_ID);

    expect(result).toEqual({ outcome: 'sent' });
    expect(repository.save.mock.calls[0][0].status).toBe('sent');
  });

  it('given a sent request, when the use case runs, should not send again', async () => {
    repository.findById.mockResolvedValue(aContactRequest({ status: 'sent' }));

    const result = await useCase.execute(FIXED_ID);

    expect(result).toEqual({ outcome: 'already-sent' });
    expect(notifier.notifyTeam).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('given an unknown id, when the use case runs, should report it and send nothing', async () => {
    const result = await useCase.execute('missing');

    expect(result).toEqual({ outcome: 'not-found' });
    expect(notifier.notifyTeam).not.toHaveBeenCalled();
  });

  it('given the save fails, when the email was sent, should pass the error to the caller', async () => {
    repository.findById.mockResolvedValue(aContactRequest());
    repository.save.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute(FIXED_ID)).rejects.toThrow('database down');
  });
});
