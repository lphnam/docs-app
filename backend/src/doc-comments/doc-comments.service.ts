import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocComment } from './entities/doc-comment.entity';
import { CreateDocCommentDto } from './dto/create-doc-comment.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class DocCommentsService {
  constructor(@InjectRepository(DocComment) private repo: Repository<DocComment>) {}

  create(dto: CreateDocCommentDto, author: User) {
    return this.repo.save(this.repo.create({ ...dto, author }));
  }

  findByFilePath(filePath: string) {
    if (!filePath) throw new BadRequestException('filePath is required');
    return this.repo.find({ where: { filePath }, order: { createdAt: 'ASC' } });
  }

  async resolve(id: string) {
    await this.repo.update(id, { resolved: true });
    const comment = await this.repo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException(`DocComment ${id} not found`);
    return comment;
  }
}
