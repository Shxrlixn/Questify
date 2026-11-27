import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Player } from './player.entity';

@Entity('player_progress')
@Index(['playerId', 'adventureId', 'clueId'], { unique: true })
export class PlayerProgress {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
 playerId: number;

  @Column()
  adventureId: number;

  @Column()
  clueId: number;

  @CreateDateColumn()
  solvedAt: Date;

   @ManyToOne(() => Player, (player) => player.progress, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'playerId' })
  player: Player;
}