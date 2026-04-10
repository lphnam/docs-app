import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { IsString, IsNotEmpty } from 'class-validator';

class AddCommentDto { @IsString() @IsNotEmpty() body: string; }

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private service: TicketsService) {}

  @Post() create(@Body() dto: CreateTicketDto, @Request() req: any) { return this.service.create(dto, req.user); }
  @Get('search') search(@Query('q') q: string) { return q?.length >= 2 ? this.service.search(q) : []; }
  @Get() findAll(@Query('status') status?: string, @Query('sprintId') sprintId?: string, @Query('epicId') epicId?: string) {
    return this.service.findAll({ status, sprintId, epicId });
  }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateTicketDto, @Request() req: any) { return this.service.update(id, dto, req.user); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
  @Post(':id/comments') addComment(@Param('id') id: string, @Body() dto: AddCommentDto, @Request() req: any) { return this.service.addComment(id, dto.body, req.user); }
  @Get(':id/comments') getComments(@Param('id') id: string) { return this.service.getComments(id); }
  @Get(':id/activity') getActivity(@Param('id') id: string) { return this.service.getActivity(id); }
}
