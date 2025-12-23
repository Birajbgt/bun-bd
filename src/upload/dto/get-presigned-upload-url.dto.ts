import { IsString, IsNotEmpty } from 'class-validator';

export class GetPresignedUploadUrlDto {
  @IsString()
  @IsNotEmpty()
  fileName: string;
}
