import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Adventure } from './entity/adventure.entity';
import { CreateAdventureDto } from './dto/create-adventure.dto';
import { Player } from './entity/player.entity';
import { PlayerProgress } from './entity/player-progress.entity';

@Injectable()
export class AdventuresService {
  constructor(
    @InjectRepository(Adventure)
    private readonly adventureRepository: Repository<Adventure>,

    @InjectRepository(PlayerProgress)
    private readonly progressRepository: Repository<PlayerProgress>,

    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
  ) {}

  // Normalize answers so capitalization and extra spaces do not matter.
  private normalizeAnswer(value: string | null | undefined): string {
    return (value ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  // Create a hunt with its clues
  create(dto: CreateAdventureDto) {
    const adventure = this.adventureRepository.create({
      title: dto.title,
      description: dto.description,
      location: dto.location,
      reward: dto.reward,
      clues: dto.clues,
    });

    return this.adventureRepository.save(adventure);
  }

  // Create a new player profile; reject blank or duplicate names
  async createPlayer(displayName: string) {
    const normalizedName = (displayName ?? '').trim();

    if (!normalizedName) {
      throw new BadRequestException('Display name is required.');
    }

    const existingPlayer = await this.playerRepository
      .createQueryBuilder('player')
      .where('LOWER(player.displayName) = LOWER(:displayName)', {
        displayName: normalizedName,
      })
      .getOne();

    if (existingPlayer) {
      throw new ConflictException(
        'That name already exists. Select the existing player or choose another name.',
      );
    }

    const player = this.playerRepository.create({
      displayName: normalizedName,
    });

    return this.playerRepository.save(player);
  }

  // Get existing players for player selection
  findPlayers() {
    return this.playerRepository.find({
      select: {
        id: true,
        displayName: true,
      },
      order: { displayName: 'ASC' },
    });
  }

  // Get all published hunts for the Explore page
  async findPublished() {
    const adventures = await this.adventureRepository.find({
      where: { status: 'PUBLISHED' },
      relations: { clues: true },
      order: { id: 'DESC' },
    });

    return adventures.map((adventure) => ({
      id: adventure.id,
      title: adventure.title,
      description: adventure.description,
      location: adventure.location,
      reward: adventure.reward,
      status: adventure.status,
      createdAt: adventure.createdAt,
      clueCount: adventure.clues.length,
    }));
  }

  // Get a hunt, including its answers (for the creator/admin)
  findOne(id: number) {
    return this.adventureRepository.findOne({
      where: { id },
      relations: { clues: true },
    });
  }

  // Publish a hunt
  async publish(id: number) {
    const adventure = await this.adventureRepository.findOne({
      where: { id },
    });

    if (!adventure) {
      return null;
    }

    adventure.status = 'PUBLISHED';
    return this.adventureRepository.save(adventure);
  }

  // Get the player-facing hunt without exposing answers
  async findForPlayer(id: number) {
    const adventure = await this.adventureRepository.findOne({
      where: { id, status: 'PUBLISHED' },
      relations: { clues: true },
    });

    if (!adventure) {
      return null;
    }

    return {
      id: adventure.id,
      title: adventure.title,
      description: adventure.description,
      location: adventure.location,
      reward: adventure.reward,
      clues: adventure.clues
        .sort((a, b) => a.order - b.order)
        .map((clue) => ({
          id: clue.id,
          question: clue.question,
          order: clue.order,
        })),
    };
  }

  // Check an answer and save progress when correct
  async checkAnswer(
    adventureId: number,
    clueId: number,
    answer: string,
    playerId: number,
  ) {
    const adventure = await this.adventureRepository.findOne({
      where: { id: adventureId, status: 'PUBLISHED' },
      relations: { clues: true },
    });

    if (!adventure) {
      return {
        correct: false,
        message: 'Hunt not found or not published.',
      };
    }

    const clue = adventure.clues.find((item) => item.id === clueId);

    if (!clue) {
      return {
        correct: false,
        message: 'Clue not found in this hunt.',
      };
    }

    const player = await this.playerRepository.findOne({
      where: { id: playerId },
    });

    if (!player) {
      return {
        correct: false,
        message: 'Player not found. Create a player first.',
      };
    }

    const submittedAnswer = this.normalizeAnswer(answer);
    const expectedAnswer = this.normalizeAnswer(clue.answer);

    if (!submittedAnswer || submittedAnswer !== expectedAnswer) {
      return {
        correct: false,
        message: 'Not quite—try again!',
      };
    }

    // Check whether this clue has already been solved by this player.
    const existingProgress = await this.progressRepository.findOne({
      where: {
        playerId,
        adventureId,
        clueId,
      },
    });

    // Insert progress only if it does not already exist.
    if (!existingProgress) {
      const progress = this.progressRepository.create({
        playerId,
        adventureId,
        clueId,
      });

      await this.progressRepository.save(progress);
    }

    return {
      correct: true,
      message: 'Correct! Clue solved.',
    };
  }
}