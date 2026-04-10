import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { DocsService } from './docs.service';

@Controller('docs')
export class DocsController {
  constructor(private docs: DocsService) {}

  @Get('tree')
  getTree() { return this.docs.getTree(); }

  @Get('content')
  getContent(@Query('path') filePath: string) {
    if (!filePath) throw new BadRequestException('path is required');
    return { content: this.docs.getContent(filePath), path: filePath };
  }
}
