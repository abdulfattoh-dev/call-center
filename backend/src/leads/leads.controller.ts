import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException, Get, Query, Delete, Param, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { LeadsService } from './leads.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('leads')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeadsController {
	constructor(private readonly leadsService: LeadsService) {}

	@Post('import')
	@Roles('admin')
	@UseInterceptors(FileInterceptor('file'))
	async importCsv(@UploadedFile() file?: Express.Multer.File, @Query('campaignId') campaignId?: string) {
		if (!file) throw new BadRequestException('CSV file is required');
		
		// Validate file type
		if (!file.originalname.toLowerCase().endsWith('.csv')) {
			throw new BadRequestException('Only CSV files are allowed');
		}

		const result = await this.leadsService.importCsv(file.buffer.toString('utf-8'), campaignId);
		return result;
	}

	@Get()
	@Roles('admin', 'seller')
	async list(
		@Query('status') status?: string, 
		@Query('campaignId') campaignId?: string,
		@Query('page') page = '1', 
		@Query('limit') limit = '20'
	) {
		return this.leadsService.list({ 
			status, 
			campaignId,
			page: parseInt(page), 
			limit: parseInt(limit) 
		});
	}

	@Get('stats')
	@Roles('admin', 'seller')
	async getStats() {
		return this.leadsService.getStats();
	}

	@Delete(':id')
	@Roles('admin')
	async deleteLead(@Param('id') id: string) {
		const deleted = await this.leadsService.deleteLead(id);
		if (!deleted) {
			throw new BadRequestException('Lead not found');
		}
		return { success: true };
	}

	@Post(':id/reset')
	@Roles('admin')
	async resetLead(@Param('id') id: string) {
		await this.leadsService.resetLead(id);
		return { success: true };
	}

	@Post('campaign/:id/reset')
	@Roles('admin')
	async resetCampaign(@Param('id') id: string) {
		await this.leadsService.resetCampaign(id);
		return { success: true };
	}
}
