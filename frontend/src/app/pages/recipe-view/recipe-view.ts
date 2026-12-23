import { Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../recipes/recipe.service';
import { UserService } from '../../user.service';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { ReportDialog } from '../../shared/report-dialog/report-dialog';
import { RecipeDetails, RecipeIngredient } from '../../recipes/recipe-details.model';
import { ContentReportService } from '../../reports/content-report.service';
import { ContentReportTarget, ReportableContentType } from '../../reports/content-report.model';

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 20;

const FRACTIONS: Record<string, string> = {
    '0.25': '¼',
    '0.5': '½',
    '0.75': '¾',
};

@Component({
    selector: 'app-recipe-view',
    imports: [RouterLink, ConfirmDialog, ReportDialog],
    templateUrl: './recipe-view.html',
    styleUrl: './recipe-view.css',
})
export class RecipeView {
    private route = inject(ActivatedRoute);
    private recipeService = inject(RecipeService);
    private location = inject(Location);
    private router = inject(Router);
    private userService = inject(UserService);
    private reportService = inject(ContentReportService);
    readonly recipeId = this.route.snapshot.paramMap.get('id') ?? '';
    readonly recipeData = signal<RecipeDetails | null>(null);
    readonly loadError = signal('');
    readonly currentUser = this.userService.currentUser;
    readonly reportTarget = signal<ContentReportTarget | null>(null);
    readonly reportError = signal('');
    readonly reportSuccess = signal('');

    // dugmad "Edit" i "Delete" vidi samo autor recepta
    readonly canManage = computed(() => {
        const username = this.currentUser()?.username;
        // probni recepti nemaju authorUsername, pa za njih uvek dobijamo false
        return !!username && this.recipeData()?.authorUsername === username;
    });
    readonly deleting = signal(false);      // true dok cekamo da bekend obrise recept
    readonly showDeleteDialog = signal(false);
    readonly deleteError = signal('');
    readonly servings = signal(1);

    readonly scaledIngredients = computed(() => {
        const recipe = this.recipeData();
        if (!recipe) {
            return [];
        }
        const factor = this.servings() / recipe.servings;
        return recipe.ingredients.map(ingredient => this.formatIngredient(ingredient, factor));
    });

    readonly checkedIngredients = signal<ReadonlySet<number>>(new Set());

    readonly isSaved = signal(false);

    constructor() {
        this.loadRecipe();
    }

    private loadRecipe(): void {
        if (this.recipeService.isBackendId(this.recipeId)) {
            this.recipeService.fetchRecipe(this.recipeId).subscribe({
                next: recipe => this.showRecipe(recipe),
                error: err => {
                    // 401 = korisnik nije prijavljen
                    if (err instanceof HttpErrorResponse && err.status === 401) {
                        this.loadError.set('Please log in to see this recipe.');
                        return;
                    }
                    this.loadError.set(
                        this.userService.getErrorMessage(err, 'Recipe could not be loaded.'),
                    );
                },
            });
        } else {
            this.showRecipe(this.recipeService.getRecipeDetails(this.recipeId));
        }
    }

    private showRecipe(recipe: RecipeDetails): void {
        this.recipeData.set(recipe);
        this.servings.set(recipe.servings);
    }

    goBack(): void {
        this.location.back();
    }

    confirmDelete(): void {
        this.showDeleteDialog.set(false);
        this.deleteError.set('');
        this.deleting.set(true);

        this.recipeService.deleteRecipe(this.recipeId).subscribe({
            next: () => this.router.navigateByUrl('/profile', { replaceUrl: true }),
            error: err => {
                this.deleting.set(false);
                this.deleteError.set(
                    this.userService.getErrorMessage(err, 'The recipe could not be deleted. Please try again.'),
                );
            },
        });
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

    openReport(contentType: ReportableContentType, contentId: string, contentLabel: string): void {
        this.reportError.set('');
        this.reportSuccess.set('');
        this.reportTarget.set({ contentType, contentId, contentLabel });
    }

    submitReport(reason: string): void {
        const target = this.reportTarget();
        if (!target) return;

        this.reportService.create(target, reason).subscribe({
            next: () => {
                this.reportTarget.set(null);
                this.reportSuccess.set('Your report has been submitted. Track its status in My reports.');
            },
            error: error => {
                this.reportError.set(
                    this.userService.getErrorMessage(error, 'Your report could not be submitted.'),
                );
            },
        });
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