export class CreateAdventureDto {
  title: string;
  description: string;
  location?: string;
  reward?: string;
  clues: {
    question: string;
    answer: string;
    order: number;
  }[];
}