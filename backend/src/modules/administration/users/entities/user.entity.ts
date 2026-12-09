import {
  Entity,
  Column,
  ManyToMany,
  JoinTable,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';


@Entity('users')
@Index('idx_user_email_unique', ['email'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('idx_user_username_unique', ['username'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class User extends BaseAuditEntity {
  @Column({ type: 'varchar', length: 50 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl?: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'force_password_change', type: 'boolean', default: false })
  forcePasswordChange: boolean;

  @Column({ name: 'password_updated_at', type: 'timestamptz', nullable: true })
  passwordUpdatedAt?: Date;

  @Column({ name: 'reset_password_token', type: 'varchar', length: 255, nullable: true })
  resetPasswordToken?: string;

  @Column({ name: 'reset_password_expires', type: 'timestamptz', nullable: true })
  resetPasswordExpires?: Date;

  @Column({ name: 'two_factor_secret', type: 'varchar', length: 255, nullable: true, select: false })
  twoFactorSecret?: string;

  @Column({ name: 'is_two_factor_enabled', type: 'boolean', default: false })
  isTwoFactorEnabled: boolean;

  @Column({ name: 'backup_codes', type: 'jsonb', nullable: true, select: false })
  backupCodes?: string[];

  @Column({ name: 'google_id', type: 'varchar', length: 255, nullable: true })
  googleId?: string;

  @Column({ name: 'email_otp_code', type: 'varchar', length: 10, nullable: true })
  emailOtpCode?: string;

  @Column({ name: 'email_otp_expires', type: 'timestamptz', nullable: true })
  emailOtpExpires?: Date;

  @ManyToMany('Role', 'users', { eager: false })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: any[];

  @OneToMany('AuthSession', 'user')
  sessions: any[];
}


