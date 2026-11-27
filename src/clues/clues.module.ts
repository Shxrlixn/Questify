import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clue } from './clue.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Clue])],
})
export class CluesModule {}