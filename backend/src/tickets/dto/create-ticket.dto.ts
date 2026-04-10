import { IsString, IsNotEmpty, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { TicketStatus, TicketPriority } from '../entities/ticket.entity';

export class CreateTicketDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsOptional() description?: string;
  @IsEnum(TicketStatus) @IsOptional() status?: TicketStatus;
  @IsEnum(TicketPriority) @IsOptional() priority?: TicketPriority;
  @IsUUID() @IsOptional() assigneeId?: string;
  @IsUUID() @IsOptional() epicId?: string;
  @IsUUID() @IsOptional() sprintId?: string;
}
