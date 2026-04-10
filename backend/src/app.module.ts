import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { DocsModule } from './docs/docs.module';
import { DocCommentsModule } from './doc-comments/doc-comments.module';
import { TicketsModule } from './tickets/tickets.module';
import { EpicsModule } from './epics/epics.module';
import { SprintsModule } from './sprints/sprints.module';
import { LabelsModule } from './labels/labels.module';
import { User } from './users/entities/user.entity';
import { Epic } from './epics/entities/epic.entity';
import { Sprint } from './sprints/entities/sprint.entity';
import { Label } from './labels/entities/label.entity';
import { Ticket } from './tickets/entities/ticket.entity';
import { TicketComment } from './tickets/entities/ticket-comment.entity';
import { TicketActivity } from './tickets/entities/ticket-activity.entity';
import { DocComment } from './doc-comments/entities/doc-comment.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST') || 'localhost',
        port: parseInt(config.get('DB_PORT') || '5432'),
        username: config.get('DB_USER') || 'postgres',
        password: config.get('DB_PASSWORD') || '',
        database: config.get('DB_NAME') || 'docs_app',
        entities: [User, Epic, Sprint, Label, Ticket, TicketComment, TicketActivity, DocComment],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: false,
      }),
    }),
    AuthModule,
    DocsModule,
    DocCommentsModule,
    TicketsModule,
    EpicsModule,
    SprintsModule,
    LabelsModule,
  ],
})
export class AppModule {}
