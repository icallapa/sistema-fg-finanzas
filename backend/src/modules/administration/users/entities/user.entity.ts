import {
  Entity,
  Column,
  ManyToMany,
  ManyToOne,
  JoinTable,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseAuditEntity } from '../../../../common/entities/base-audit.entity';
import type { Branch } from '../../branches/domain/entities/branch.entity';

export type UserType = 'ADMIN' | 'SUPERVISOR' | 'OPERATOR' | 'CASHIER' | 'AUDITOR';


@Entity('users')
@Index('idx_user_email_unique', ['email'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('idx_user_username_unique', ['username'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('idx_user_allowed_ip', ['allowedIp'], {
  where: 'deleted_at IS NULL AND allowed_ip IS NOT NULL',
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

  @Column({ name: 'allowed_ip', type: 'varchar', length: 45, nullable: true })
  allowedIp?: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  code?: string | null;

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate?: string | null;

  @Column({ type: 'text', nullable: true })
  address?: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone?: string | null;

  @Column({ name: 'internal_phone', type: 'varchar', length: 20, nullable: true })
  internalPhone?: string | null;

  @Column({ name: 'user_type', type: 'varchar', length: 30, default: 'OPERATOR' })
  userType: UserType;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId?: string | null;

  @ManyToOne('Branch', { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: Branch | null;

  @Column({ name: 'cash_register_number', type: 'varchar', length: 20, nullable: true })
  cashRegisterNumber?: string | null;

  @Column({ name: 'deposit_limit', type: 'numeric', precision: 14, scale: 2, default: 0 })
  depositLimit: number;

  @Column({ name: 'withdrawal_limit', type: 'numeric', precision: 14, scale: 2, default: 0 })
  withdrawalLimit: number;

  @Column({ name: 'max_approval_amount', type: 'numeric', precision: 14, scale: 2, default: 0 })
  maxApprovalAmount: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'failed_login_attempts', type: 'int', default: 0 })
  failedLoginAttempts: number;

  @Column({ name: 'is_locked', type: 'boolean', default: false })
  isLocked: boolean;

  @Column({ name: 'locked_at', type: 'timestamptz', nullable: true })
  lockedAt?: Date | null;

  @Column({ name: 'locked_reason', type: 'text', nullable: true })
  lockedReason?: string | null;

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

  @ManyToMany('Branch', { eager: false })
  @JoinTable({
    name: 'user_branches',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'branch_id', referencedColumnName: 'id' },
  })
  authorizedBranches: Branch[];

  @OneToMany('AuthSession', 'user')
  sessions: any[];
}


