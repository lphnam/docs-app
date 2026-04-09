import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EpicsService } from './epics.service';
import { Epic } from './entities/epic.entity';

describe('EpicsService', () => {
  let service: EpicsService;
  const mockRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1', status: 'open', ...entity })),
    find: jest.fn().mockResolvedValue([]),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        EpicsService,
        { provide: getRepositoryToken(Epic), useValue: mockRepo },
      ],
    }).compile();
    service = module.get(EpicsService);
  });

  it('create saves an epic', async () => {
    const result = await service.create({ title: 'Phase 1' });
    expect(mockRepo.save).toHaveBeenCalled();
    expect(result.title).toBe('Phase 1');
  });

  it('findAll returns epics', async () => {
    await service.findAll();
    expect(mockRepo.find).toHaveBeenCalled();
  });

  it('remove deletes an epic', async () => {
    await service.remove('uuid-1');
    expect(mockRepo.delete).toHaveBeenCalledWith('uuid-1');
  });
});
