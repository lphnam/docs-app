import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany,
  JoinTable, CreateDateColumn, UpdateDateColumn, JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Epic } from '../../epics/entities/epic.entity';
import { Sprint } from '../../sprints/entities/sprint.entity';
import { Label } from '../../labels/entities/label.entity';

export enum TicketStatus {
  BACKLOG = 'backlog', TODO = 'todo', IN_PROGRESS = 'in_progress', DONE = 'done',
}
export enum TicketPriority {
  LOW = 'low', MEDIUM = 'medium', HIGH = 'high', CRITICAL = 'critical',
}

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() title: string;
  @Column({ nullable: true, type: 'text' }) description: string;
  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.BACKLOG }) status: TicketStatus;
  @Column({ type: 'enum', enum: TicketPriority, default: TicketPriority.MEDIUM }) priority: TicketPriority;
  @ManyToOne(() => User, { nullable: true, eager: true }) @JoinColumn({ name: 'assignee_id' }) assignee: User;
  @ManyToOne(() => Epic, { nullable: true, eager: true }) @JoinColumn({ name: 'epic_id' }) epic: Epic;
  @ManyToOne(() => Sprint, { nullable: true, eager: true }) @JoinColumn({ name: 'sprint_id' }) sprint: Sprint;
  @ManyToMany(() => Label, { eager: true }) @JoinTable({ name: 'ticket_labels' }) labels: Label[];
  @Column({ default: 0 }) position: number;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
