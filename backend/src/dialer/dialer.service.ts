import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Campaign, CampaignDocument, Lead, LeadDocument, CallLog, CallLogDocument } from '../schemas';
import { SipService } from '../spunika/sip.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class DialerService {
  private readonly logger = new Logger(DialerService.name);
  private runningCampaigns = new Map<string, boolean>();
  private activeCalls = new Map<string, any>();

  constructor(
    @InjectModel(Campaign.name) private readonly campaignModel: Model<CampaignDocument>,
    @InjectModel(Lead.name) private readonly leadModel: Model<LeadDocument>,
    @InjectModel(CallLog.name) private readonly callLogModel: Model<CallLogDocument>,
    private readonly sipService: SipService,
    private readonly sellersService: SellersService,
  ) {}

  async startCampaign(campaignId: string) {
    if (this.runningCampaigns.get(campaignId)) {
      return { ok: true, running: true };
    }
    
    this.runningCampaigns.set(campaignId, true);
    this.logger.log(`Starting campaign ${campaignId}`);
    
    // Start the dialing loop
    this.dialingLoop(campaignId).catch((e) => {
      this.logger.error(`Campaign ${campaignId} error:`, e);
      this.runningCampaigns.set(campaignId, false);
    });
    
    return { ok: true };
  }

  async stopCampaign(campaignId: string) {
    this.runningCampaigns.set(campaignId, false);
    this.logger.log(`Stopping campaign ${campaignId}`);
    
    // Hang up any active calls for this campaign
    for (const [callId, callData] of this.activeCalls.entries()) {
      if (callData.campaignId === campaignId) {
        try {
          await this.sipService.hangupCall(callId);
          this.activeCalls.delete(callId);
        } catch (error) {
          this.logger.error(`Failed to hang up call ${callId}:`, error);
        }
      }
    }
    
    return { ok: true };
  }

  private async dialingLoop(campaignId: string) {
    while (this.runningCampaigns.get(campaignId)) {
      try {
        // Get next available lead
        const lead = await this.leadModel.findOneAndUpdate(
          { 
            campaignId: new Types.ObjectId(campaignId), 
            status: 'new',
            attempts: { $lt: 3 } // Max 3 attempts per lead
          },
          { 
            $set: { 
              status: 'calling', 
              lastCallAt: new Date() 
            }, 
            $inc: { attempts: 1 } 
          },
          { new: true }
        );

        if (!lead) {
          // No more leads to call, wait a bit and check again
          await new Promise(resolve => setTimeout(resolve, 5000));
          continue;
        }

        // Make the call
        await this.makeCall(lead, campaignId);

        // Wait before next call (30 seconds as per requirements)
        await new Promise(resolve => setTimeout(resolve, 30000));

      } catch (error) {
        this.logger.error(`Error in dialing loop for campaign ${campaignId}:`, error);
        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10s on error
      }
    }
  }

  private async makeCall(lead: LeadDocument, campaignId: string) {
    try {
      const fromNumber = process.env.SIP_FROM_NUMBER || '+998901234567';
      
      const callResult = await this.sipService.initiateCall(lead.phone, fromNumber);

      // Store active call info
      this.activeCalls.set(callResult.callId, {
        leadId: lead._id,
        campaignId,
        phone: lead.phone,
        startTime: new Date()
      });

      // Create call log entry
      await this.callLogModel.create({
        leadId: lead._id,
        campaignId: new Types.ObjectId(campaignId),
        callId: callResult.callId,
        status: 'initiated',
        phone: lead.phone,
        timestamp: new Date()
      });

      this.logger.log(`Calling ${lead.phone} (call ID: ${callResult.callId})`);

    } catch (error) {
      this.logger.error(`Failed to call ${lead.phone}:`, error);
      
      // Mark lead as failed
      await this.leadModel.updateOne(
        { _id: lead._id },
        { $set: { status: 'failed' } }
      );

      // Log the failure
      await this.callLogModel.create({
        leadId: lead._id,
        campaignId: new Types.ObjectId(campaignId),
        status: 'failed',
        phone: lead.phone,
        timestamp: new Date(),
        error: error.message
      });
    }
  }

  async handleCallAnswered(callId: string) {
    const callData = this.activeCalls.get(callId);
    if (!callData) {
      this.logger.warn(`No call data found for call ID: ${callId}`);
      return;
    }

    try {
      // Find available seller
      const availableSeller = await this.sellersService.findAvailableSeller();
      
      if (availableSeller && availableSeller.phone) {
        // Transfer call to seller
        await this.sipService.transferCall(callId, availableSeller.phone);
        
        // Update call log
        await this.callLogModel.updateOne(
          { callId },
          { 
            $set: { 
              status: 'transferred',
              sellerId: availableSeller._id,
              transferredAt: new Date()
            }
          }
        );

        // Update lead status
        await this.leadModel.updateOne(
          { _id: callData.leadId },
          { $set: { status: 'completed' } }
        );

        this.logger.log(`Call ${callId} transferred to seller ${availableSeller.phone}`);
      } else {
        // No available seller, hang up
        await this.sipService.hangupCall(callId);
        
        await this.callLogModel.updateOne(
          { callId },
          { 
            $set: { 
              status: 'no_seller_available',
              completedAt: new Date()
            }
          }
        );

        this.logger.log(`No available seller for call ${callId}, hanging up`);
      }

    } catch (error) {
      this.logger.error(`Error handling answered call ${callId}:`, error);
    } finally {
      this.activeCalls.delete(callId);
    }
  }

  async handleCallCompleted(callId: string, status: string) {
    const callData = this.activeCalls.get(callId);
    if (!callData) return;

    try {
      // Update call log
      await this.callLogModel.updateOne(
        { callId },
        { 
          $set: { 
            status: status === 'completed' ? 'completed' : 'no_answer',
            completedAt: new Date()
          }
        }
      );

      // Update lead status if not answered
      if (status !== 'completed') {
        await this.leadModel.updateOne(
          { _id: callData.leadId },
          { $set: { status: 'no_answer' } }
        );
      }

    } catch (error) {
      this.logger.error(`Error handling completed call ${callId}:`, error);
    } finally {
      this.activeCalls.delete(callId);
    }
  }

  isCampaignRunning(campaignId: string): boolean {
    return this.runningCampaigns.get(campaignId) || false;
  }

  getActiveCalls(): any[] {
    return Array.from(this.activeCalls.entries()).map(([callId, data]) => ({
      callId,
      ...data
    }));
  }
}

