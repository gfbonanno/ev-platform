import {
  aContactRequestRepositoryMock,
  aFixedClock,
  aNewContactRequest,
  FIXED_ID,
  FIXED_NOW,
} from '@test/fixtures/index.js';
import { ContactRequest } from '../domain/contact-request.js';
import { ContactConsentRequiredError } from '../domain/contact-request.errors.js';
import { CreateContactRequestUseCase } from './create-contact-request.use-case.js';

describe('CreateContactRequestUseCase', () => {
  let repository: ReturnType<typeof aContactRequestRepositoryMock>;
  let useCase: CreateContactRequestUseCase;

  beforeEach(() => {
    repository = aContactRequestRepositoryMock();
    useCase = new CreateContactRequestUseCase(repository, aFixedClock());
  });

  it('saves a pending contact request and returns its id', async () => {
    const result = await useCase.execute(aNewContactRequest());

    expect(result).toEqual({ id: FIXED_ID });
    expect(repository.save).toHaveBeenCalledTimes(1);

    const saved = repository.save.mock.calls[0][0] as ContactRequest;
    expect(saved).toBeInstanceOf(ContactRequest);
    expect(saved.id).toBe(FIXED_ID);
    expect(saved.status).toBe('pending');
    expect(saved.createdAt).toEqual(FIXED_NOW);
  });

  it('takes the id from the repository', async () => {
    repository.nextId.mockReturnValue('another-id');

    const result = await useCase.execute(aNewContactRequest());

    expect(result).toEqual({ id: 'another-id' });
  });

  it('saves nothing when consent is missing', async () => {
    await expect(
      useCase.execute(aNewContactRequest({ consent: false })),
    ).rejects.toThrow(ContactConsentRequiredError);

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('passes repository failures to the caller', async () => {
    repository.save.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute(aNewContactRequest())).rejects.toThrow(
      'database down',
    );
  });
});
