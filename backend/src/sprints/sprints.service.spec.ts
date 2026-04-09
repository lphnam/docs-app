import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { SprintsService } from './sprints.service';
import { Sprint } from './entities/sprint.entity';

describe('SprintsService', () => {
  let service: SprintsService;
  const mockRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1', status: 'planned', ...entity })),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue(null),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        SprintsService,
        { provide: getRepositoryToken(Sprint), useValue: mockRepo },
      ],
    }).compile();
    service = module.get(SprintsService);
    jest.clearAllMocks();
  });

  it('create saves a sprint', async () => {
    const result = await service.create({ title: 'Sprint 1' });
    expect(mockRepo.save).toHaveBeenCalled();
    expect(result.title).toBe('Sprint 1');
  });

  it('start activates a sprint when no other is active', async () => {
    mockRepo.findOne.mockResolvedValueOnce(null);
    await service.start('uuid-1');
    expect(mockRepo.save).toHaveBeenCalledWith(expect.objectContaining({ status: 'active' }));
  });

  it('start throws when another sprint is active', async () => {
    mockRepo.findOne.mockResolvedValueOnce({ id: 'other', status: 'active' });
    await expect(service.start('uuid-1')).rejects.toThrow(BadRequestException);
  });
});
