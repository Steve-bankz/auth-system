import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { ApiKey } from './api-key.entity';
import { User } from 'src/users/user.entity';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';

interface UserPayload {
  sub: string;
  email: string;
}

@Injectable()
export class KeysService {
  constructor(
    @InjectRepository(ApiKey)
    private apiKeyRepository: Repository<ApiKey>,
  ) {}

  async create(userPayload: UserPayload, expiresInDays?: number) {
    const prefix = `sk_live_${crypto.randomBytes(8).toString('hex')}`;
    const secret = crypto.randomBytes(24).toString('hex');
    const plainTextKey = `${prefix}.${secret}`;

    const hashedKey = await bcrypt.hash(secret, 10);

    const apiKeyData: DeepPartial<ApiKey> = {
      prefix: prefix,
      key: hashedKey,
      user: { id: userPayload.sub },
    };

    let expiresAtDate: Date | null = null;
    if (expiresInDays) {
      expiresAtDate = new Date();
      expiresAtDate.setDate(expiresAtDate.getDate() + expiresInDays);
      apiKeyData.expires_at = expiresAtDate;
    }

    const newApiKey = this.apiKeyRepository.create(apiKeyData);
    await this.apiKeyRepository.save(newApiKey);

    return {
      message:
        'API key created successfully. Store it securely, you will not see it again.',
      apiKey: plainTextKey,
      expiresAt: expiresAtDate,
    };
  }

  async validateApiKey(fullKey: string): Promise<User | null> {
    const parts = fullKey.split('.');
    if (parts.length !== 2) {
      return null; 
    }

    const [prefix, secret] = parts;

    const apiKey = await this.apiKeyRepository.findOne({ where: { prefix } });

    if (!apiKey) {
      return null; 
    }

    const isSecretMatching = await bcrypt.compare(secret, apiKey.key);

    if (!isSecretMatching) {
      return null;
    }

    if (apiKey.revoked) {
      return null; 
    }

    if (apiKey.expires_at && apiKey.expires_at < new Date()) {
      return null; 
    }

    return apiKey.user;
  }
}