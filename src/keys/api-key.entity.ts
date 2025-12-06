import { User } from '../users/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn, 
} from 'typeorm';

@Entity('api_keys')
export class ApiKey {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true }) 
  prefix: string;

  @Column()
  key: string; 

  @ManyToOne(() => User, { nullable: false, eager: true }) 
  @JoinColumn({ name: 'user_id' }) 
  user: User;

  @Column({ nullable: true })
  expires_at: Date;

  @Column({ default: false })
  revoked: boolean;

  @CreateDateColumn()
  created_at: Date;
}