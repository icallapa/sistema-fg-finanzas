import { Entity, Column, Index } from 'typeorm';
import { BaseAuditEntity } from '../../../../../common/entities/base-audit.entity';
import {
  ConfigurationCategory,
  ConfigurationMetadata,
  ConfigurationValueType,
} from '../enums/configuration.enums';

@Entity('configurations')
@Index('idx_unique_configurations_key', ['key'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('idx_configurations_category', ['category'], {
  where: '"deleted_at" IS NULL',
})
@Index('idx_configurations_is_public', ['isPublic'], {
  where: '"deleted_at" IS NULL',
})
export class Configuration extends BaseAuditEntity {
  @Column({ name: 'key', type: 'varchar', length: 100 })
  key: string;

  @Column({ name: 'value', type: 'text', nullable: true })
  value: string | null;

  @Column({ name: 'value_type', type: 'varchar', length: 20 })
  valueType: ConfigurationValueType;

  @Column({ name: 'category', type: 'varchar', length: 50 })
  category: ConfigurationCategory;

  @Column({ name: 'label', type: 'varchar', length: 150 })
  label: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic: boolean;

  @Column({ name: 'is_editable', type: 'boolean', default: true })
  isEditable: boolean;

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder: number;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: ConfigurationMetadata | null;
}
