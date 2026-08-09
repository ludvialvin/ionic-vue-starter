import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Budi Santoso' })
  @Column()
  name: string;

  @ApiProperty({ example: 'budi@example.com' })
  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  /** Hilangkan field sensitif sebelum dikirim ke client. */
  toSafe(): Omit<User, 'password' | 'toSafe'> {
    const { password, ...safe } = this;
    void password;
    return safe;
  }
}
