import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CallLog, CallLogDocument } from '../schemas';
import axios from 'axios';

@Injectable()
export class SpunikaService {
  private readonly logger = new Logger(SpunikaService.name);
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly phoneNumber: string;

  constructor(@InjectModel(CallLog.name) private readonly callLogModel: Model<CallLogDocument>) {
    this.apiUrl = process.env.SPUNIKA_API_URL || 'https://api.spunika.com';
    this.apiKey = process.env.SPUNIKA_API_KEY || '';
    this.phoneNumber = process.env.SPUNIKA_PHONE_NUMBER || '';
  }

  async callLead(params: { to: string; statusCallbackUrl: string; answerUrl: string }) {
    try {
      const response = await axios.post(`${this.apiUrl}/calls`, {
        to: params.to,
        from: this.phoneNumber,
        answer_url: params.answerUrl,
        status_callback_url: params.statusCallbackUrl,
        status_callback_events: ['initiated', 'ringing', 'answered', 'completed']
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      this.logger.log(`Created Spunika call ${response.data.call_id} to ${params.to}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to create Spunika call to ${params.to}:`, error);
      throw error;
    }
  }

  async transferCall(callId: string, toNumber: string) {
    try {
      const response = await axios.post(`${this.apiUrl}/calls/${callId}/transfer`, {
        to: toNumber
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      this.logger.log(`Transferred call ${callId} to ${toNumber}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to transfer call ${callId}:`, error);
      throw error;
    }
  }

  async hangupCall(callId: string) {
    try {
      const response = await axios.delete(`${this.apiUrl}/calls/${callId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      this.logger.log(`Hung up call ${callId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to hang up call ${callId}:`, error);
      throw error;
    }
  }
}
