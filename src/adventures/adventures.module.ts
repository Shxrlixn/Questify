import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Adventure } from './entity/adventure.entity';
import { AdventuresService } from './adventures.service';
import { AdventuresController } from './adventures.controller';
import { Player } from './entity/player.entity';
import { PlayerProgress } from './entity/player-progress.entity';
import { Clue } from '../clues/clue.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([Adventure, Clue, PlayerProgress, Player]),
  ],
  controllers: [AdventuresController],
  providers: [AdventuresService],
  exports: [AdventuresService],
})
export class AdventuresModule {}