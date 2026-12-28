export interface Recipe {
  readonly averageRating: number | null;
  readonly ratingCount: number;
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly time: number;
  readonly category: string;
  readonly imageUrl: string;
}