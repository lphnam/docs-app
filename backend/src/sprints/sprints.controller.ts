import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SprintsService } from './sprints.service';

@Controller('sprints') @UseGuards(JwtAuthGuard)
export class SprintsController {
  constructor(private service: SprintsService) {}
  @Post() create(@Body() dto: any) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.service.update(id, dto); }
  @Post(':id/start') start(@Param('id') id: string) { return this.service.start(id); }
  @Post(':id/complete') complete(@Param('id') id: string) { return this.service.complete(id); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
}
