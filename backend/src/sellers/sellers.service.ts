import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Seller, SellerDocument } from '../schemas';
import { User, UserDocument } from '../schemas';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SellersService {
  constructor(
    @InjectModel(Seller.name) private readonly sellerModel: Model<SellerDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async getProfile(userId: string) {
    return await this.sellerModel.findOne({ userId }).exec();
  }

  async updateProfile(userId: string, phone: string) {
    return await this.sellerModel.findOneAndUpdate(
      { userId },
      { phone },
      { upsert: true, new: true }
    );
  }

  async setAvailability(userId: string, availability: string) {
    return await this.sellerModel.findOneAndUpdate(
      { userId },
      { availability },
      { upsert: true, new: true }
    );
  }

  async getAllSellers() {
    const sellers = await this.sellerModel.find().populate('userId', 'email').exec();
    return {
      items: sellers.map(seller => ({
        _id: seller._id,
        email: (seller.userId as any).email,
        phone: seller.phone,
        availability: seller.availability,
        createdAt: (seller as any).createdAt
      }))
    };
  }

  async createSeller(email: string, password: string, phone: string) {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.userModel.create({
      email,
      password: hashedPassword,
      role: 'seller'
    });

    // Create seller profile
    const seller = await this.sellerModel.create({
      userId: user._id,
      phone,
      availability: 'offline'
    });

    return {
      _id: seller._id,
      email: user.email,
      phone: seller.phone,
      availability: seller.availability,
      createdAt: (seller as any).createdAt
    };
  }

  async findAvailableSeller() {
    return await this.sellerModel.findOne({
      availability: 'available',
      phone: { $exists: true, $ne: null }
    }).populate('userId', 'email').exec();
  }

  async getAvailableSellers() {
    return await this.sellerModel.find({
      availability: 'available'
    }).populate('userId', 'email').exec();
  }

  async updateLastCallTime(sellerId: string) {
    return await this.sellerModel.findByIdAndUpdate(
      sellerId,
      { lastCallAt: new Date() },
      { new: true }
    );
  }

  async getSellerStats(sellerId: string) {
    const seller = await this.sellerModel.findById(sellerId).populate('userId', 'email').exec();
    if (!seller) {
      throw new Error('Seller not found');
    }

    return {
      _id: seller._id,
      email: (seller.userId as any).email,
      phone: seller.phone,
      availability: seller.availability,
      lastCallAt: seller.lastCallAt,
      createdAt: (seller as any).createdAt
    };
  }

  async getAllSellerStats() {
    const sellers = await this.sellerModel.find().populate('userId', 'email').exec();
    return {
      items: sellers.map(seller => ({
        _id: seller._id,
        email: (seller.userId as any).email,
        phone: seller.phone,
        availability: seller.availability,
        lastCallAt: seller.lastCallAt,
        createdAt: (seller as any).createdAt
      }))
    };
  }
}


