import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SellersModule } from './sellers/sellers.module';
import { LeadsModule } from './leads/leads.module';
import { LogsModule } from './logs/logs.module';
import { DialerModule } from './dialer/dialer.module';
import { SipModule } from './spunika/spunika.module';
import { GatewayGateway } from './ws/gateway/gateway.gateway';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/ibratf'),
    AuthModule,
    UsersModule,
    SellersModule,
    LeadsModule,
    LogsModule,
    DialerModule,
    SipModule,
  ],
  controllers: [AppController],
  providers: [AppService, GatewayGateway],
})
export class AppModule {}
