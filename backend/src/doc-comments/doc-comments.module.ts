import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocComment } from './entities/doc-comment.entity';
import { DocCommentsService } from './doc-comments.service';
import { DocCommentsController } from './doc-comments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DocComment])],
  providers: [DocCommentsService],
  controllers: [DocCommentsController],
})
export class DocCommentsModule {}
