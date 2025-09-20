import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SipService } from './sip.service';
import { SipController } from './spunika.controller';
import { CallLog, CallLogSchema } from '../schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CallLog.name, schema: CallLogSchema }
    ])
  ],
  providers: [SipService],
  controllers: [SipController],
  exports: [SipService],
})
export class SipModule {}
