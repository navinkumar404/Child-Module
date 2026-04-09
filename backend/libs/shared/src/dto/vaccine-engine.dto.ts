import { IsString, IsEnum, IsOptional, IsDateString, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum EngineStatus {
  SCHEDULED = 'scheduled',
  GIVEN = 'given',
  CATCH_UP = 'catch-up',
  MISSED = 'missed',
  EXPIRED = 'expired',
  SKIPPED = 'skipped',
  AUTO_GIVEN = 'auto-given',
}

export class VaccineStateEntryDto {
  @IsString()
  vaccineId!: string;

  @IsEnum(EngineStatus)
  status!: EngineStatus;

  @IsDateString()
  scheduledDate!: string;

  @IsDateString()
  originalDueDate!: string;

  @IsOptional()
  @IsDateString()
  givenDate?: string;

  @IsOptional()
  @IsBoolean()
  isAutoAdministered?: boolean;

  @IsOptional()
  @IsString()
  rescheduledReason?: string;
}

export class SyncEngineStatesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VaccineStateEntryDto)
  entries!: VaccineStateEntryDto[];
}

export class UpdateSingleStateDto {
  @IsEnum(EngineStatus)
  @IsOptional()
  status?: EngineStatus;

  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @IsOptional()
  @IsDateString()
  givenDate?: string;

  @IsOptional()
  @IsBoolean()
  isAutoAdministered?: boolean;

  @IsOptional()
  @IsString()
  rescheduledReason?: string;
}

export class UpdateChildStateDto {
  @IsString()
  state!: string;
}
