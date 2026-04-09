import { Controller, Post, Get, Patch, Body, Query, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocCommentsService } from './doc-comments.service';
import { CreateDocCommentDto } from './dto/create-doc-comment.dto';

@Controller('doc-comments')
@UseGuards(JwtAuthGuard)
export class DocCommentsController {
  constructor(private service: DocCommentsService) {}
  @Post() create(@Body() dto: CreateDocCommentDto, @Request() req: any) { return this.service.create(dto, req.user); }
  @Get() findByFilePath(@Query('filePath') filePath: string) { return this.service.findByFilePath(filePath); }
  @Patch(':id/resolve') resolve(@Param('id') id: string) { return this.service.resolve(id); }
}
