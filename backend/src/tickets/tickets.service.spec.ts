import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TicketsService } from './tickets.service';
import { Ticket } from './entities/ticket.entity';
import { TicketComment } from './entities/ticket-comment.entity';
import { TicketActivity } from './entities/ticket-activity.entity';

describe('TicketsService', () => {
  let service: TicketsService;

  const mockTicketRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1', status: 'backlog', ...entity })),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue({ id: 'uuid-1', title: 'Test', status: 'backlog' }),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
    createQueryBuilder: jest.fn().mockReturnValue({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    }),
  };
  const mockCommentRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'comment-1', ...entity })),
    find: jest.fn().mockResolvedValue([]),
  };
  const mockActivityRepo = {
    save: jest.fn().mockResolvedValue({}),
    find: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: getRepositoryToken(Ticket), useValue: mockTicketRepo },
        { provide: getRepositoryToken(TicketComment), useValue: mockCommentRepo },
        { provide: getRepositoryToken(TicketActivity), useValue: mockActivityRepo },
      ],
    }).compile();
    service = module.get(TicketsService);
  });

  it('create saves a ticket and logs activity', async () => {
    const actor = { id: 'user-1' } as any;
    await service.create({ title: 'Test ticket' }, actor);
    expect(mockTicketRepo.save).toHaveBeenCalled();
    expect(mockActivityRepo.save).toHaveBeenCalled();
  });

  it('findAll returns tickets', async () => {
    const result = await service.findAll();
    expect(mockTicketRepo.find).toHaveBeenCalled();
    expect(Array.isArray(result)).toBe(true);
  });

  it('search queries by title or description', async () => {
    await service.search('SDK');
    expect(mockTicketRepo.createQueryBuilder).toHaveBeenCalled();
  });

  it('remove deletes a ticket', async () => {
    await service.remove('uuid-1');
    expect(mockTicketRepo.delete).toHaveBeenCalledWith('uuid-1');
  });
});
