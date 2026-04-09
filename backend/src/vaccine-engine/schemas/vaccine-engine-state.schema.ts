import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type VaccineEngineStateDocument = HydratedDocument<VaccineEngineState>;

export enum EngineStatus {
  SCHEDULED = 'scheduled',
  GIVEN = 'given',
  CATCH_UP = 'catch-up',
  MISSED = 'missed',
  EXPIRED = 'expired',
  SKIPPED = 'skipped',
  AUTO_GIVEN = 'auto-given',
}

@Schema({ timestamps: true, collection: 'vaccine_engine_states' })
export class VaccineEngineState {
  @Prop({ type: String, required: true, index: true })
  registrationId!: string;

  @Prop({ type: String, required: true, index: true })
  vaccineId!: string;

  @Prop({ type: String, enum: EngineStatus, default: EngineStatus.SCHEDULED })
  status!: EngineStatus;

  @Prop({ type: Date, required: true })
  scheduledDate!: Date;

  @Prop({ type: Date, required: true })
  originalDueDate!: Date;

  @Prop({ type: Date, default: null })
  givenDate?: Date | null;

  @Prop({ type: Boolean, default: false })
  isAutoAdministered!: boolean;

  @Prop({ type: String, default: null })
  rescheduledReason?: string | null;

  @Prop({ type: String, default: null })
  childState?: string | null;
}

export const VaccineEngineStateSchema = SchemaFactory.createForClass(VaccineEngineState);

// Compound index for fast per-child lookup
VaccineEngineStateSchema.index({ registrationId: 1, vaccineId: 1 }, { unique: true });
VaccineEngineStateSchema.index({ registrationId: 1, status: 1 });
