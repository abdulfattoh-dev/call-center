import { Controller, Post, Body, Param, Get, Logger } from '@nestjs/common';
import { SipService } from './sip.service';

@Controller('sip')
export class SipController {
  private readonly logger = new Logger(SipController.name);

  constructor(private readonly sipService: SipService) {}

  @Post('call/initiate')
  async initiateCall(@Body() body: { to: string; from: string }) {
    this.logger.log(`Initiating SIP call to ${body.to} from ${body.from}`);
    return await this.sipService.initiateCall(body.to, body.from);
  }

  @Post('call/transfer')
  async transferCall(@Body() body: { callId: string; to: string }) {
    this.logger.log(`Transferring call ${body.callId} to ${body.to}`);
    return await this.sipService.transferCall(body.callId, body.to);
  }

  @Post('call/hangup')
  async hangupCall(@Body() body: { callId: string }) {
    this.logger.log(`Hanging up call ${body.callId}`);
    return await this.sipService.hangupCall(body.callId);
  }

  @Post('webhook/answer')
  async handleCallAnswered(@Body() body: any) {
    this.logger.log('Call answered webhook received:', body);
    return await this.sipService.handleCallAnswered(body);
  }

  @Post('webhook/status')
  async handleCallStatus(@Body() body: any) {
    this.logger.log('Call status webhook received:', body);
    return await this.sipService.handleCallStatus(body);
  }

  @Get('status')
  async getSipStatus() {
    return await this.sipService.getStatus();
  }
}
