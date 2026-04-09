import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Epic } from './entities/epic.entity';

@Injectable()
export class EpicsService {
  constructor(@InjectRepository(Epic) private repo: Repository<Epic>) {}
  create(dto: { title: string; description?: string }) { return this.repo.save(this.repo.create(dto)); }
  findAll() { return this.repo.find({ order: { createdAt: 'ASC' } }); }
  async update(id: string, dto: Partial<{ title: string; description: string; status: string }>) {
    const epic = await this.repo.findOne({ where: { id } });
    return this.repo.save({ ...epic, ...dto });
  }
  remove(id: string) { return this.repo.delete(id); }
}
