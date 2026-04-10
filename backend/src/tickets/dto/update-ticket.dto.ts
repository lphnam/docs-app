import { PartialType } from '@nestjs/mapped-types';
import { CreateTicketDto } from './create-ticket.dto';
import { IsArray, IsUUID, IsOptional } from 'class-validator';

export class UpdateTicketDto extends PartialType(CreateTicketDto) {
  @IsArray() @IsUUID(undefined, { each: true }) @IsOptional() labelIds?: string[];
}
