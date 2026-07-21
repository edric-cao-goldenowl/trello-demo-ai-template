import {
  IsDateString,
  IsHexColor,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateCardDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsHexColor()
  coverColor?: string;

  @IsOptional()
  @IsString()
  listId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
