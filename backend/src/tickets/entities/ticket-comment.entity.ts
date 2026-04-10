import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Ticket } from './ticket.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ticket_comments')
export class TicketComment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Ticket, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'ticket_id' }) ticket: Ticket;
  @ManyToOne(() => User, { eager: true }) @JoinColumn({ name: 'author_id' }) author: User;
  @Column({ type: 'text' }) body: string;
  @CreateDateColumn() createdAt: Date;
}
