import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { VaccineEngineController } from './vaccine-engine.controller';
import { VaccineEngineService } from './vaccine-engine.service';
import { VaccineEngineState, VaccineEngineStateSchema } from './schemas/vaccine-engine-state.schema';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: VaccineEngineState.name, schema: VaccineEngineStateSchema },
    ]),
  ],
  controllers: [VaccineEngineController],
  providers: [VaccineEngineService],
  exports: [VaccineEngineService],
})
export class VaccineEngineModule {}
