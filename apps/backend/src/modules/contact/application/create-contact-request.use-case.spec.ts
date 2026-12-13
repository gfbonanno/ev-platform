import {
  aContactRequestRepositoryMock,
  aFixedClock,
  aNewContactRequest,
  ContactRequestRepositoryMock,
  FIXED_ID,
  FIXED_NOW,
} from '@test/fixtures/index.js';
import { ContactRequest } from '../domain/contact-request.js';
import { ContactConsentRequiredError } from '../domain/contact-request.errors.js';
import { CreateContactRequestUseCase } from './create-contact-request.use-case.js';

describe('CreateContactRequestUseCase', () => {
  let repository: ContactRequestRepositoryMock;
  let useCase: CreateContactRequestUseCase;

  beforeEach(() => {
    repository = aContactRequestRepositoryMock();
    useCase = new CreateContactRequestUseCase(repository, aFixedClock());
  });

  it('given a valid form, when the use case runs, should save a pending request and return its id', async () => {
    const result = await useCase.execute(aNewContactRequest());

    expect(result).toEqual({ id: FIXED_ID });
    expect(repository.save).toHaveBeenCalledTimes(1);

    const saved = repository.save.mock.calls[0][0];
    expect(saved).toBeInstanceOf(ContactRequest);
    expect(saved.id).toBe(FIXED_ID);
    expect(saved.status).toBe('pending');
    expect(saved.createdAt).toEqual(FIXED_NOW);
  });

  it('given the repository hands out an id, when the use case runs, should return that id', async () => {
    repository.nextId.mockReturnValue('another-id');

    const result = await useCase.execute(aNewContactRequest());

    expect(result).toEqual({ id: 'another-id' });
  });

  it('given a form without consent, when the use case runs, should throw and save nothing', async () => {
    await expect(
      useCase.execute(aNewContactRequest({ consent: false })),
    ).rejects.toThrow(ContactConsentRequiredError);

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('given the repository fails, when the use case runs, should pass the error to the caller', async () => {
    repository.save.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute(aNewContactRequest())).rejects.toThrow(
      'database down',
    );
  });
});
