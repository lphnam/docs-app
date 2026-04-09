import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Label } from './entities/label.entity';

@Injectable()
export class LabelsService {
  constructor(@InjectRepository(Label) private repo: Repository<Label>) {}
  create(dto: { name: string; color?: string }) { return this.repo.save(this.repo.create(dto)); }
  findAll() { return this.repo.find(); }
  async update(id: string, dto: Partial<{ name: string; color: string }>) {
    const label = await this.repo.findOne({ where: { id } });
    return this.repo.save({ ...label, ...dto });
  }
  remove(id: string) { return this.repo.delete(id); }
}
