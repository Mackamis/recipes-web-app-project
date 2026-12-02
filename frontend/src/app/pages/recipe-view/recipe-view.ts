import { Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RecipeService } from '../../recipes/recipe.service';
import { RecipeIngredient } from '../../recipes/recipe-details.model';

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 20;

const FRACTIONS: Record<string, string> = {
    '0.25': '¼',
    '0.5': '½',
    '0.75': '¾',
};

@Component({
    selector: 'app-recipe-view',
    imports: [],
    templateUrl: './recipe-view.html',
    styleUrl: './recipe-view.css',
})
export class RecipeView {
    private route = inject(ActivatedRoute);
    private recipeService = inject(RecipeService);
    private location = inject(Location);
    private readonly recipeId = this.route.snapshot.paramMap.get('id') ?? '';
    readonly recipe = this.recipeService.getRecipeDetails(this.recipeId);
    readonly servings = signal(this.recipe.servings);
    readonly scaledIngredients = computed(() => {
        const factor = this.servings() / this.recipe.servings;
        return this.recipe.ingredients.map(ingredient => this.formatIngredient(ingredient, factor));
    });

    readonly checkedIngredients = signal<ReadonlySet<number>>(new Set());

    readonly isSaved = signal(false);

    goBack(): void {
        this.location.back();
    }

    increaseServings(): void {
        this.servings.update(value => Math.min(value + 1, MAX_SERVINGS));
    }

    decreaseServings(): void {
        this.servings.update(value => Math.max(value - 1, MIN_SERVINGS));
    }

    get canDecrease(): boolean {
        return this.servings() > MIN_SERVINGS;
    }

    get canIncrease(): boolean {
        return this.servings() < MAX_SERVINGS;
    }

    toggleIngredient(index: number): void {
        this.checkedIngredients.update(current => {
            const next = new Set(current);
            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }
            return next;
        });
    }

    toggleSaved(): void {
        this.isSaved.update(value => !value);
    }

    private formatIngredient(ingredient: RecipeIngredient, factor: number): string {
        if (ingredient.amount === null) {
            return ingredient.name;
        }

        const amount = this.formatAmount(ingredient.amount * factor);
        return [amount, ingredient.unit, ingredient.name].filter(Boolean).join(' ');
    }

    private formatAmount(value: number): string {
        const rounded = Math.round(value * 4) / 4;
        if (rounded >= 10) {
            return String(Math.round(value));
        }

        const whole = Math.floor(rounded);
        const fraction = FRACTIONS[String(rounded - whole)] ?? '';

        if (whole === 0) return fraction || '0';
        return fraction ? `${whole} ${fraction}` : String(whole);
    }
}