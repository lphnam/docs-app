import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('doc_comments')
export class DocComment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() filePath: string;
  @ManyToOne(() => User, { eager: true }) @JoinColumn({ name: 'author_id' }) author: User;
  @Column({ type: 'text' }) body: string;
  @Column({ default: false }) resolved: boolean;
  @Column({ nullable: true, type: 'uuid' }) parentId: string;
  @CreateDateColumn() createdAt: Date;
}
