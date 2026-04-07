import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Ticket } from './ticket.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ticket_activity')
export class TicketActivity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Ticket, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'ticket_id' }) ticket: Ticket;
  @ManyToOne(() => User, { eager: true }) @JoinColumn({ name: 'actor_id' }) actor: User;
  @Column() type: string;
  @Column({ type: 'jsonb', default: '{}' }) payload: Record<string, any>;
  @CreateDateColumn() createdAt: Date;
}
