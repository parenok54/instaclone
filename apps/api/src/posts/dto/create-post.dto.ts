import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';

class MediaInput {
  @IsString()
  url!: string;

  @IsOptional()
  @IsString()
  type?: string; // IMAGE | VIDEO

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  width?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  height?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(36000)
  duration?: number | null;
}

export class CreatePostDto {
  @IsOptional()
  @IsString()
  caption?: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaInput)
  media!: MediaInput[];
}
