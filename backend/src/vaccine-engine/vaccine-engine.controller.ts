import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
  Req,
} from '@nestjs/common';
import { VaccineEngineService } from './vaccine-engine.service';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import {
  SyncEngineStatesDto,
  UpdateSingleStateDto,
} from '@wombto18/shared';

@Controller('vaccine-engine')
@UseGuards(AuthGuard)
export class VaccineEngineController {
  constructor(
    private readonly engineService: VaccineEngineService,
  ) {}

  /**
   * GET /vaccine-engine/:registrationId
   * Fetch all persisted engine states for a child.
   */
  @Get(':registrationId')
  async getEngineStates(@Param('registrationId') registrationId: string) {
    const states = await this.engineService.getAll(registrationId);
    return { success: true, data: states, count: states.length };
  }

  /**
   * PATCH /vaccine-engine/:registrationId/sync
   * Bulk save the entire current schedule snapshot.
   */
  @Patch(':registrationId/sync')
  async syncEngineStates(
    @Param('registrationId') registrationId: string,
    @Body() dto: SyncEngineStatesDto,
  ) {
    const result = await this.engineService.upsert(
      registrationId,
      dto.entries.map((e) => ({
        vaccineId: e.vaccineId,
        status: e.status,
        scheduledDate: new Date(e.scheduledDate),
        originalDueDate: new Date(e.originalDueDate),
        givenDate: e.givenDate ? new Date(e.givenDate) : null,
        isAutoAdministered: e.isAutoAdministered ?? false,
        rescheduledReason: e.rescheduledReason ?? null,
      })),
    );
    return {
      success: true,
      data: result,
      message: `Synced ${result.inserted} new, ${result.updated} updated`,
    };
  }

  /**
   * PATCH /vaccine-engine/:registrationId/state/:vaccineId
   * Update a single vaccine state entry (used after each mv() action).
   */
  @Patch(':registrationId/state/:vaccineId')
  async updateSingleState(
    @Param('registrationId') registrationId: string,
    @Param('vaccineId') vaccineId: string,
    @Body() dto: UpdateSingleStateDto,
  ) {
    const updates: any = {};
    if (dto.status) updates.status = dto.status;
    if (dto.scheduledDate) updates.scheduledDate = new Date(dto.scheduledDate);
    if (dto.givenDate !== undefined) updates.givenDate = dto.givenDate ? new Date(dto.givenDate) : null;
    if (dto.isAutoAdministered !== undefined) updates.isAutoAdministered = dto.isAutoAdministered;
    if (dto.rescheduledReason !== undefined) updates.rescheduledReason = dto.rescheduledReason;

    const updated = await this.engineService.updateOne(registrationId, vaccineId, updates);
    return { success: true, data: updated };
  }
}
