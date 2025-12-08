import { Injectable, NotFoundException, ForbiddenException, } from '@nestjs/common';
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

    const ACTIVE_KEY_LIMIT = 2; 

    const activeKeyCount = await this.apiKeyRepository.count({
      where: {
        user: { id: userPayload.sub },
        revoked: false, 
      },
    });

    if (activeKeyCount >= ACTIVE_KEY_LIMIT) {
      throw new ForbiddenException(
        `You have reached the maximum number of active API keys (${ACTIVE_KEY_LIMIT}). Please revoke an old key before creating a new one.`,
      );
    }

  const MAX_EXPIRATION_DAYS = 90; 
  const DEFAULT_EXPIRATION_DAYS = 30; 

  let finalExpiresInDays: number;

  if (expiresInDays) {
    finalExpiresInDays = Math.min(expiresInDays, MAX_EXPIRATION_DAYS);
  } else {
    finalExpiresInDays = DEFAULT_EXPIRATION_DAYS;
  }

  const prefix = `sk_live_${crypto.randomBytes(8).toString('hex')}`;
  const secret = crypto.randomBytes(24).toString('hex');
  const plainTextKey = `${prefix}.${secret}`;

  const hashedKey = await bcrypt.hash(secret, 10);

  const expiresAtDate = new Date();
  expiresAtDate.setDate(expiresAtDate.getDate() + finalExpiresInDays);

  const apiKeyData: DeepPartial<ApiKey> = {
    prefix: prefix,
    key: hashedKey,
    user: { id: userPayload.sub },
    expires_at: expiresAtDate, 
  };

  const newApiKey = this.apiKeyRepository.create(apiKeyData);
  await this.apiKeyRepository.save(newApiKey);

  return {
    message: `API key created successfully. It will expire in ${finalExpiresInDays} days.`,
    id: newApiKey.id,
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

  async revoke(keyId: string, userId: string): Promise<{ message: string }> {
  const apiKey = await this.apiKeyRepository.findOne({
    where: {
      id: keyId,
      user: { id: userId }, 
    },
  });

  if (!apiKey) {
    throw new NotFoundException('API Key not found or you do not have permission to revoke it.');
  }

  apiKey.revoked = true;
  await this.apiKeyRepository.save(apiKey);

  return { message: 'API key has been successfully revoked.' };
}

  async adminRevoke(keyId: string): Promise<{ message: string }> {
  const apiKey = await this.apiKeyRepository.findOne({ where: { id: keyId } });

  if (!apiKey) {
    throw new NotFoundException('API Key not found.');
  }

  apiKey.revoked = true;
  await this.apiKeyRepository.save(apiKey);

  return { message: 'API key has been successfully revoked by an administrator.' };
}
}