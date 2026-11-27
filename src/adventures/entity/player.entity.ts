import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { PlayerProgress } from './player-progress.entity';

@Entity('players')
export class Player {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  displayName: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => PlayerProgress, (progress) => progress.player)
  progress: PlayerProgress[];
}