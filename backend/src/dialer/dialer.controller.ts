import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { DialerService } from './dialer.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('dialer')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DialerController {
  constructor(private readonly dialerService: DialerService) {}

  @Post('start/:id')
  @Roles('seller')
  async startCampaign(@Param('id') id: string) {
    return await this.dialerService.startCampaign(id);
  }

  @Post('stop/:id')
  @Roles('seller')
  async stopCampaign(@Param('id') id: string) {
    return await this.dialerService.stopCampaign(id);
  }

  @Get('status/:id')
  @Roles('seller')
  async getCampaignStatus(@Param('id') id: string) {
    return {
      running: this.dialerService.isCampaignRunning(id),
      activeCalls: this.dialerService.getActiveCalls()
    };
  }

  @Get('active-calls')
  @Roles('seller')
  async getActiveCalls() {
    return {
      calls: this.dialerService.getActiveCalls()
    };
  }
}

