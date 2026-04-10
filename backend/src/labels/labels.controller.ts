import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LabelsService } from './labels.service';

@Controller('labels') @UseGuards(JwtAuthGuard)
export class LabelsController {
  constructor(private service: LabelsService) {}
  @Post() create(@Body() dto: any) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
}
