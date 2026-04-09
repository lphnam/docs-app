import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateDocCommentDto {
  @IsString() @IsNotEmpty() filePath: string;
  @IsString() @IsNotEmpty() body: string;
  @IsUUID() @IsOptional() parentId?: string;
}
