// src/admin/admin.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { KeysService } from 'src/keys/keys.service';

@Injectable()
export class AdminService {
  constructor(private keysService: KeysService) {}

  async adminRevokeKey(keyId: string) {
    // We need a new method in KeysService for this
    return this.keysService.adminRevoke(keyId);
  }
}