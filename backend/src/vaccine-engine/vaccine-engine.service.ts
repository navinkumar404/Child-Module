import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VaccineEngineState, VaccineEngineStateDocument } from './schemas/vaccine-engine-state.schema';

@Injectable()
export class VaccineEngineService {
  constructor(
    @InjectModel(VaccineEngineState.name)
    private readonly engineStateModel: Model<VaccineEngineStateDocument>,
  ) {}

  /**
   * Get all engine states for a child.
   * Returns an array of VaccineEngineState documents.
   */
  async getAll(registrationId: string): Promise<VaccineEngineStateDocument[]> {
    return this.engineStateModel.find({ registrationId }).sort({ vaccineId: 1 }).exec();
  }

  /**
   * Bulk upsert — saves an entire schedule snapshot.
   * Uses upsert with the compound unique index { registrationId, vaccineId }.
   */
  async upsert(
    registrationId: string,
    entries: Array<{
      vaccineId: string;
      status: string;
      scheduledDate: Date;
      originalDueDate: Date;
      givenDate?: Date | null;
      isAutoAdministered?: boolean;
      rescheduledReason?: string | null;
      childState?: string | null;
    }>,
  ): Promise<{ inserted: number; updated: number }> {
    let inserted = 0;
    let updated = 0;

    for (const entry of entries) {
      const existing = await this.engineStateModel
        .findOne({ registrationId, vaccineId: entry.vaccineId })
        .exec();

      if (existing) {
        // Update existing
        await this.engineStateModel
          .updateOne(
            { registrationId, vaccineId: entry.vaccineId },
            {
              $set: {
                status: entry.status,
                scheduledDate: entry.scheduledDate,
                originalDueDate: entry.originalDueDate,
                givenDate: entry.givenDate ?? null,
                isAutoAdministered: entry.isAutoAdministered ?? false,
                rescheduledReason: entry.rescheduledReason ?? null,
                childState: entry.childState ?? null,
              },
            },
          )
          .exec();
        updated++;
      } else {
        // Insert new
        await this.engineStateModel.create({
          registrationId,
          vaccineId: entry.vaccineId,
          status: entry.status,
          scheduledDate: entry.scheduledDate,
          originalDueDate: entry.originalDueDate,
          givenDate: entry.givenDate ?? null,
          isAutoAdministered: entry.isAutoAdministered ?? false,
          rescheduledReason: entry.rescheduledReason ?? null,
          childState: entry.childState ?? null,
        });
        inserted++;
      }
    }

    return { inserted, updated };
  }

  /**
   * Update a single vaccine state entry.
   */
  async updateOne(
    registrationId: string,
    vaccineId: string,
    updates: {
      status?: string;
      scheduledDate?: Date;
      givenDate?: Date | null;
      isAutoAdministered?: boolean;
      rescheduledReason?: string | null;
    },
  ): Promise<VaccineEngineStateDocument> {
    const existing = await this.engineStateModel
      .findOne({ registrationId, vaccineId })
      .exec();

    if (!existing) {
      throw new NotFoundException(
        `No engine state found for registrationId=${registrationId}, vaccineId=${vaccineId}`,
      );
    }

    Object.assign(existing, updates);
    return existing.save();
  }

  /**
   * Get a single vaccine state entry.
   */
  async getOne(
    registrationId: string,
    vaccineId: string,
  ): Promise<VaccineEngineStateDocument | null> {
    return this.engineStateModel
      .findOne({ registrationId, vaccineId })
      .exec();
  }

  /**
   * Delete all engine states for a registration (used when re-initializing with new state).
   */
  async resetAll(registrationId: string): Promise<{ deletedCount: number }> {
    const result = await this.engineStateModel.deleteMany({ registrationId }).exec();
    return { deletedCount: result.deletedCount ?? 0 };
  }
}
