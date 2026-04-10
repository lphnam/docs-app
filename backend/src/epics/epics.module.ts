import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Epic } from './entities/epic.entity';
import { EpicsService } from './epics.service';
import { EpicsController } from './epics.controller';

@Module({ imports: [TypeOrmModule.forFeature([Epic])], providers: [EpicsService], controllers: [EpicsController], exports: [EpicsService] })
export class EpicsModule {}
