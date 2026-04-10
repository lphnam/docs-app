import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sprint } from './entities/sprint.entity';

@Injectable()
export class SprintsService {
  constructor(@InjectRepository(Sprint) private repo: Repository<Sprint>) {}
  create(dto: { title: string; startDate?: string; endDate?: string }) { return this.repo.save(this.repo.create(dto)); }
  findAll() { return this.repo.find({ order: { createdAt: 'DESC' } }); }
  async update(id: string, dto: any) {
    const sprint = await this.repo.findOne({ where: { id } });
    return this.repo.save({ ...sprint, ...dto });
  }

  async start(id: string) {
    const active = await this.repo.findOne({ where: { status: 'active' } });
    if (active && active.id !== id) throw new BadRequestException('Another sprint is already active');
    return this.repo.save({ id, status: 'active' });
  }

  complete(id: string) { return this.repo.save({ id, status: 'completed' }); }
  remove(id: string) { return this.repo.delete(id); }
}
