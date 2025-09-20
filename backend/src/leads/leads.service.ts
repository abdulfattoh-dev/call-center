import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lead, LeadDocument } from '../schemas';
import { parse } from 'csv-parse/sync';

function normalizePhone(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) return null;
  if (cleaned.length < 10) return null;
  return cleaned;
}

@Injectable()
export class LeadsService {
  constructor(@InjectModel(Lead.name) private readonly leadModel: Model<LeadDocument>) {}

  async importCsv(csvText: string, campaignId?: string): Promise<{ imported: number; skipped: number; errors: string[] }> {
    const records: string[][] = parse(csvText, { skip_empty_lines: true });
    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const [index, row] of records.entries()) {
      try {
        const raw = row[0]?.toString().trim();
        if (!raw) { 
          skipped++; 
          errors.push(`Row ${index + 1}: Empty phone number`);
          continue; 
        }
        
        const phone = normalizePhone(raw);
        if (!phone) { 
          skipped++; 
          errors.push(`Row ${index + 1}: Invalid phone number format - ${raw}`);
          continue; 
        }

        // Check if phone already exists
        const existing = await this.leadModel.findOne({ phone });
        if (existing) {
          skipped++;
          errors.push(`Row ${index + 1}: Phone number already exists - ${phone}`);
          continue;
        }

        // Create new lead
        await this.leadModel.create({
          phone,
          status: 'new',
          attempts: 0,
          campaignId: campaignId ? new Types.ObjectId(campaignId) : undefined,
          createdAt: new Date()
        });
        
        imported++;
      } catch (error) {
        skipped++;
        errors.push(`Row ${index + 1}: ${error.message}`);
      }
    }

    return { imported, skipped, errors };
  }

  async list(params: { status?: string; campaignId?: string; page: number; limit: number }) {
    const filter: any = {};
    if (params.status) filter.status = params.status;
    if (params.campaignId) filter.campaignId = new Types.ObjectId(params.campaignId);
    
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    
    const [items, total] = await Promise.all([
      this.leadModel.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      this.leadModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async getStats() {
    const stats = await this.leadModel.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result: { [key: string]: number } = {
      total: 0,
      new: 0,
      calling: 0,
      completed: 0,
      no_answer: 0,
      failed: 0
    };

    for (const stat of stats) {
      result[stat._id] = stat.count;
      result.total += stat.count;
    }

    return result;
  }

  async deleteLead(leadId: string) {
    const result = await this.leadModel.deleteOne({ _id: new Types.ObjectId(leadId) });
    return result.deletedCount > 0;
  }

  async resetLead(leadId: string) {
    return await this.leadModel.updateOne(
      { _id: new Types.ObjectId(leadId) },
      { 
        $set: { 
          status: 'new', 
          attempts: 0,
          lastCallAt: null
        } 
      }
    );
  }

  async resetCampaign(campaignId: string) {
    return await this.leadModel.updateMany(
      { campaignId: new Types.ObjectId(campaignId) },
      { 
        $set: { 
          status: 'new', 
          attempts: 0,
          lastCallAt: null
        } 
      }
    );
  }
}

