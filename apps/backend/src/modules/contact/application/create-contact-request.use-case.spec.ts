import {
  aContactRequestRepositoryMock,
  aDomainEventPublisherMock,
  aFixedClock,
  aNewContactRequest,
  ContactRequestRepositoryMock,
  DomainEventPublisherMock,
  FIXED_ID,
  FIXED_NOW,
} from '@test/fixtures/index.js';
import { ContactRequestCreatedEvent } from '../domain/contact-request-created.event.js';
import { ContactRequest } from '../domain/contact-request.js';
import { InvalidContactRequestError } from '../domain/contact-request.errors.js';
import { CreateContactRequestUseCase } from './create-contact-request.use-case.js';

describe('CreateContactRequestUseCase', () => {
  let repository: ContactRequestRepositoryMock;
  let events: DomainEventPublisherMock;
  let useCase: CreateContactRequestUseCase;

  beforeEach(() => {
    repository = aContactRequestRepositoryMock();
    events = aDomainEventPublisherMock();
    useCase = new CreateContactRequestUseCase(
      repository,
      aFixedClock(),
      events,
    );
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

  it('given a fixed clock, when the use case runs, should judge the birth date against that day', async () => {
    const clock = aFixedClock(new Date('1990-06-01T00:00:00.000Z'));
    useCase = new CreateContactRequestUseCase(repository, clock, events);

    await expect(
      useCase.execute(aNewContactRequest({ birthDate: '1990-06-02' })),
    ).rejects.toThrow(InvalidContactRequestError);
    await expect(
      useCase.execute(aNewContactRequest({ birthDate: '1990-05-31' })),
    ).resolves.toEqual({ id: FIXED_ID });
  });

  it('given the repository hands out an id, when the use case runs, should return that id', async () => {
    repository.nextId.mockReturnValue('another-id');

    const result = await useCase.execute(aNewContactRequest());

    expect(result).toEqual({ id: 'another-id' });
  });

  it('given a form with an invalid email, when the use case runs, should throw and save nothing', async () => {
    await expect(
      useCase.execute(aNewContactRequest({ email: 'not-an-email' })),
    ).rejects.toThrow(InvalidContactRequestError);

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('given the repository fails, when the use case runs, should pass the error to the caller', async () => {
    repository.save.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute(aNewContactRequest())).rejects.toThrow(
      'database down',
    );
  });

  it('given a valid form, when the use case runs, should publish ContactRequestCreatedEvent after the save', async () => {
    await useCase.execute(aNewContactRequest());

    expect(events.publish).toHaveBeenCalledWith(
      new ContactRequestCreatedEvent(FIXED_ID),
    );
    expect(repository.save.mock.invocationCallOrder[0]).toBeLessThan(
      events.publish.mock.invocationCallOrder[0],
    );
  });

  it('given the save fails, when the use case runs, should publish nothing', async () => {
    repository.save.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute(aNewContactRequest())).rejects.toThrow();

    expect(events.publish).not.toHaveBeenCalled();
  });

  it('given an invalid form, when the use case runs, should publish nothing', async () => {
    await expect(
      useCase.execute(aNewContactRequest({ email: 'x' })),
    ).rejects.toThrow(InvalidContactRequestError);

    expect(events.publish).not.toHaveBeenCalled();
  });
});
