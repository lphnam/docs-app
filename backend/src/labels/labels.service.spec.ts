import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { Label } from './entities/label.entity';

describe('LabelsService', () => {
  let service: LabelsService;
  const mockRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1', ...entity })),
    find: jest.fn().mockResolvedValue([]),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        LabelsService,
        { provide: getRepositoryToken(Label), useValue: mockRepo },
      ],
    }).compile();
    service = module.get(LabelsService);
  });

  it('create saves a label', async () => {
    const result = await service.create({ name: 'bug', color: '#ff0000' });
    expect(mockRepo.save).toHaveBeenCalled();
    expect(result.name).toBe('bug');
  });

  it('findAll returns labels', async () => {
    await service.findAll();
    expect(mockRepo.find).toHaveBeenCalled();
  });
});
