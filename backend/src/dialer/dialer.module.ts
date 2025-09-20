import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DialerController } from './dialer.controller';
import { DialerService } from './dialer.service';
import { Campaign, CampaignSchema } from '../schemas';
import { Lead, LeadSchema } from '../schemas';
import { CallLog, CallLogSchema } from '../schemas';
import { SipModule } from '../spunika/spunika.module';
import { SellersModule } from '../sellers/sellers.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Campaign.name, schema: CampaignSchema },
      { name: Lead.name, schema: LeadSchema },
      { name: CallLog.name, schema: CallLogSchema }
    ]),
    SipModule,
    SellersModule
  ],
  controllers: [DialerController],
  providers: [DialerService],
  exports: [DialerService],
})
export class DialerModule {}
