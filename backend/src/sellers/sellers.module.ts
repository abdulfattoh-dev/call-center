import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Seller, SellerSchema, User, UserSchema } from '../schemas'; // 👈 Userni ham chaqiramiz
import { SellersService } from './sellers.service';
import { SellersController } from './sellers.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Seller.name, schema: SellerSchema },
      { name: User.name, schema: UserSchema }, // 👈 qo‘shildi
    ]),
  ],
  controllers: [SellersController],
  providers: [SellersService],
  exports: [MongooseModule, SellersService],
  
})
export class SellersModule {}
