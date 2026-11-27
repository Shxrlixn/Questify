import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from 'typeorm';
import { Adventure } from '../adventures/entity/adventure.entity';

@Entity('clues')
export class Clue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  question: string;

  @Column()
  answer: string;

  @Column()
  order: number;

  @ManyToOne(() => Adventure, (adventure) => adventure.clues, {
    onDelete: 'CASCADE',
  })
  adventure: Adventure;
}