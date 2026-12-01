export interface Recipe {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly time: number;
  readonly category: string;
  readonly imageUrl: string;
  readonly releaseDate: string;
  readonly grade: number;
}
