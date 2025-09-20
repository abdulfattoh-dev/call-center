import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { SellersService } from './sellers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('sellers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Get('me')
  @Roles('seller')
  async getProfile(@Req() req: any) {
    return await this.sellersService.getProfile(req.user.sub);
  }

  @Post('me')
  @Roles('seller')
  async updateProfile(@Req() req: any, @Body() body: { phone: string }) {
    return await this.sellersService.updateProfile(req.user.sub, body.phone);
  }

  @Post('me/availability')
  @Roles('seller')
  async setAvailability(@Req() req: any, @Body() body: { availability: string }) {
    return await this.sellersService.setAvailability(req.user.sub, body.availability);
  }

  @Get()
  @Roles('admin')
  async getAllSellers() {
    return await this.sellersService.getAllSellers();
  }

  @Post('create')
  @Roles('admin')
  async createSeller(@Body() body: { email: string; password: string; phone: string }) {
    return await this.sellersService.createSeller(body.email, body.password, body.phone);
  }

  @Get('available')
  @Roles('admin')
  async getAvailableSellers() {
    return await this.sellersService.getAvailableSellers();
  }

  @Get('stats/:id')
  @Roles('admin')
  async getSellerStats(@Req() req: any) {
    return await this.sellersService.getSellerStats(req.params.id);
  }

  @Get('stats')
  @Roles('admin')
  async getAllSellerStats() {
    return await this.sellersService.getAllSellerStats();
  }
}


