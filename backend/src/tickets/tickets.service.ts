import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { TicketComment } from './entities/ticket-comment.entity';
import { TicketActivity } from './entities/ticket-activity.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    @InjectRepository(TicketComment) private comments: Repository<TicketComment>,
    @InjectRepository(TicketActivity) private activity: Repository<TicketActivity>,
  ) {}

  async create(dto: CreateTicketDto, actor: User): Promise<Ticket> {
    const ticket = this.tickets.create({
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      assignee: dto.assigneeId ? { id: dto.assigneeId } as User : undefined,
      epic: dto.epicId ? { id: dto.epicId } as any : undefined,
      sprint: dto.sprintId ? { id: dto.sprintId } as any : undefined,
    });
    const saved = await this.tickets.save(ticket);
    await this.activity.save({ ticket: saved, actor, type: 'created', payload: {} });
    return this.tickets.findOne({ where: { id: saved.id }, relations: ['assignee', 'epic', 'sprint', 'labels'] });
  }

  findAll(filters?: { status?: string; sprintId?: string; epicId?: string }): Promise<Ticket[]> {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.sprintId) where.sprint = { id: filters.sprintId };
    if (filters?.epicId) where.epic = { id: filters.epicId };
    return this.tickets.find({ where, order: { position: 'ASC', createdAt: 'DESC' }, relations: ['assignee', 'epic', 'sprint', 'labels'] });
  }

  findOne(id: string): Promise<Ticket> {
    return this.tickets.findOne({ where: { id }, relations: ['assignee', 'epic', 'sprint', 'labels'] });
  }

  async update(id: string, dto: UpdateTicketDto, actor: User): Promise<Ticket> {
    const ticket = await this.tickets.findOne({ where: { id } });
    if (!ticket) throw new NotFoundException();
    const oldStatus = ticket.status;
    Object.assign(ticket, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.priority !== undefined && { priority: dto.priority }),
      ...(dto.assigneeId !== undefined && { assignee: dto.assigneeId ? { id: dto.assigneeId } as User : null }),
      ...(dto.epicId !== undefined && { epic: dto.epicId ? { id: dto.epicId } as any : null }),
      ...(dto.sprintId !== undefined && { sprint: dto.sprintId ? { id: dto.sprintId } as any : null }),
    });
    if (dto.labelIds !== undefined) ticket.labels = dto.labelIds.map(lid => ({ id: lid }) as any);
    const saved = await this.tickets.save(ticket);
    if (dto.status !== undefined && dto.status !== oldStatus) {
      await this.activity.save({ ticket: saved, actor, type: 'status_changed', payload: { from: oldStatus, to: dto.status } });
    }
    return this.tickets.findOne({ where: { id }, relations: ['assignee', 'epic', 'sprint', 'labels'] });
  }

  async remove(id: string) { return this.tickets.delete(id); }

  async addComment(ticketId: string, body: string, author: User): Promise<TicketComment> {
    const ticket = await this.tickets.findOne({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException();
    const comment = await this.comments.save(this.comments.create({ ticket, author, body }));
    await this.activity.save({ ticket, actor: author, type: 'comment_added', payload: { commentId: comment.id } });
    return comment;
  }

  getComments(ticketId: string) {
    return this.comments.find({ where: { ticket: { id: ticketId } }, order: { createdAt: 'ASC' }, relations: ['author'] });
  }

  getActivity(ticketId: string) {
    return this.activity.find({ where: { ticket: { id: ticketId } }, order: { createdAt: 'ASC' }, relations: ['actor'] });
  }

  search(query: string): Promise<Ticket[]> {
    return this.tickets.createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.assignee', 'assignee')
      .leftJoinAndSelect('ticket.epic', 'epic')
      .leftJoinAndSelect('ticket.sprint', 'sprint')
      .leftJoinAndSelect('ticket.labels', 'labels')
      .where('LOWER(ticket.title) LIKE LOWER(:q)', { q: `%${query}%` })
      .orWhere('LOWER(ticket.description) LIKE LOWER(:q)', { q: `%${query}%` })
      .orderBy('ticket.updatedAt', 'DESC')
      .limit(20)
      .getMany();
  }
}
