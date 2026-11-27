import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Clue } from '../../clues/clue.entity';

@Entity('adventures')
export class Adventure {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  reward: string;

  @Column({ default: 'DRAFT' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Clue, (clue) => clue.adventure, {
    cascade: true,
  })
  clues: Clue[];
}