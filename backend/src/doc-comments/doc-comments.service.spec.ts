import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DocCommentsService } from './doc-comments.service';
import { DocComment } from './entities/doc-comment.entity';

describe('DocCommentsService', () => {
  let service: DocCommentsService;
  const mockRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1', ...entity })),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue({ id: 'uuid-1', resolved: true }),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        DocCommentsService,
        { provide: getRepositoryToken(DocComment), useValue: mockRepo },
      ],
    }).compile();
    service = module.get(DocCommentsService);
  });

  it('create saves a new comment', async () => {
    const author = { id: 'user-1' } as any;
    const result = await service.create({ filePath: 'test.md', body: 'Hello' }, author);
    expect(mockRepo.save).toHaveBeenCalled();
    expect(result).toHaveProperty('id');
  });

  it('findByFilePath queries by filePath', async () => {
    await service.findByFilePath('test.md');
    expect(mockRepo.find).toHaveBeenCalledWith(expect.objectContaining({
      where: { filePath: 'test.md' },
    }));
  });

  it('resolve marks comment as resolved', async () => {
    const result = await service.resolve('uuid-1');
    expect(mockRepo.update).toHaveBeenCalledWith('uuid-1', { resolved: true });
    expect(result.resolved).toBe(true);
  });
});
