import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Patch,
} from '@nestjs/common';

import { AdventuresService } from './adventures.service';
import { CreateAdventureDto } from './dto/create-adventure.dto';

@Controller('adventures')
export class AdventuresController {
  constructor(private readonly adventuresService: AdventuresService) {}

  // Create a hunt: POST /adventures
  @Post()
  createAdventure(@Body() dto: CreateAdventureDto) {
    return this.adventuresService.create(dto);
  }

  // Create a player: POST /adventures/players
  @Post('players')
  createPlayer(@Body('displayName') displayName: string) {
    return this.adventuresService.createPlayer(displayName);
  }

  // Get all published hunts: GET /adventures
  @Get()
  findPublished() {
    return this.adventuresService.findPublished();
  }

  // Get existing players: GET /adventures/players
  // Keep this before @Get(':id')
  @Get('players')
  findPlayers() {
    return this.adventuresService.findPlayers();
  }

  // Get one hunt, including its clues: GET /adventures/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.adventuresService.findOne(Number(id));
  }

  // Publish a hunt: PATCH /adventures/:id/publish
  @Patch(':id/publish')
  publish(@Param('id') id: string) {
    return this.adventuresService.publish(Number(id));
  }

  // Get a published hunt for playing: GET /adventures/:id/play
  @Get(':id/play')
  findForPlayer(@Param('id') id: string) {
    return this.adventuresService.findForPlayer(Number(id));
  }

  // Check a clue answer: POST /adventures/:id/clues/:clueId/answer
  @Post(':id/clues/:clueId/answer')
  checkAnswer(
    @Param('id') id: string,
    @Param('clueId') clueId: string,
    @Body('answer') answer: string,
    @Body('playerId') playerId: string,
  ) {
    return this.adventuresService.checkAnswer(
      Number(id),
      Number(clueId),
      answer,
      Number(playerId),
    );
  }
}