// src/admin/admin.module.ts
 import { Module } from '@nestjs/common';
 import { AdminController } from './admin.controller';
 import { AdminService } from './admin.service';
 import { AuthModule } from 'src/auth/auth.module';
 import { KeysModule } from 'src/keys/keys.module';
 import { UsersModule } from 'src/users/users.module'; // <-- Import UsersModule

 @Module({
   imports: [AuthModule, KeysModule, UsersModule], // <-- Add UsersModule
   controllers: [AdminController],
   providers: [AdminService],
 })
 export class AdminModule {}