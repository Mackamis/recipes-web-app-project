import { ChangeDetectorRef, Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import {
    FormArray,
    FormBuilder,
    FormGroup,
    FormControl,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../user.service';
import { RecipeService } from '../../recipes/recipe.service';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import {
    ALLERGENS,
    ApiRecipe,
    CreateRecipeRequest,
    DIET_TYPES,
    DISH_TYPES,
    INGREDIENT_OPTIONS,
    MEAL_TYPES,
    NewRecipe,
    RecipeStatus,
    SelectOption,
    UNITS,
} from '../../recipes/recipe-details.model';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_ADDITIONAL_IMAGES = 6;
const MAX_STEPS = 30;
const MAX_INGREDIENTS = 40;
const MAX_IMAGE_DIMENSION = 1000;
const JPEG_QUALITY = 0.75;

type MultiSelectName = 'allergens';

type IngredientForm = FormGroup<{
    ingredient: FormControl<string>;
    amount: FormControl<number | null>;
    unit: FormControl<string>;
}>;

type StepForm = FormGroup<{
    title: FormControl<string>;
    description: FormControl<string>;
}>;

function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Could not load image.'));
        image.src = src;
    });
}

async function compressImage(file: File): Promise<string> {
    const original = await readAsDataUrl(file);
    const image = await loadImage(original);

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
        return original;
    }

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

@Component({
    selector: 'app-add-recipe',
    imports: [ReactiveFormsModule, ConfirmDialog],
    templateUrl: './add-recipe.html',
    styleUrl: './add-recipe.css',
    host: {
        '(document:click)': 'closeDropdown()',
        '(document:keydown.escape)': 'closeDropdown()',
    },
})
export class AddRecipe {
    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    private recipeService = inject(RecipeService);
    private router = inject(Router);
    private location = inject(Location);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    readonly editId = this.route.snapshot.paramMap.get('id');
    readonly isEdit = this.editId !== null;
    readonly loading = signal(this.isEdit);     // true dok recept za izmenu stize sa bekenda
    readonly loadError = signal('');
    wasPublished = false;                       // odredjuje tekst na dugmetu (Save changes / Publish recipe)
    confirmAction: 'save' | 'delete' | null = null;     // koji dijalog za potvrdu je otvoren

    readonly mealTypes = MEAL_TYPES;
    readonly dishTypes = DISH_TYPES;
    readonly dietTypes = DIET_TYPES;
    readonly allergenOptions = ALLERGENS;
    readonly ingredientOptions = INGREDIENT_OPTIONS;
    readonly units = UNITS;

    readonly author = computed(() => {
        const user = this.userService.currentUser();
        return user?.fullName || user?.username || '';
    });

    readonly maxSteps = MAX_STEPS;
    readonly maxIngredients = MAX_INGREDIENTS;

    submitted = false;                    // da li je korisnik pokusao da objavi recept
    readonly saving = signal(false);      // true dok cekamo odgovor bekenda
    readonly serverError = signal('');
    coverImage: string | null = null;
    coverError = '';
    additionalImages: string[] = [];
    additionalError = '';
    openDropdown: MultiSelectName | null = null;

    form = this.fb.group({
        name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
        servings: this.fb.control<number | null>(null, [
            Validators.required,
            Validators.min(1),
            Validators.max(50),
        ]),
        time: this.fb.control<number | null>(null, [
            Validators.required,
            Validators.min(1),
            Validators.max(1440), // najvise 24h
        ]),
        mealType: this.fb.nonNullable.control('', Validators.required),
        dishType: this.fb.nonNullable.control('', Validators.required),
        dietType: this.fb.nonNullable.control('', Validators.required),
        allergens: this.fb.nonNullable.control<string[]>([]),
        ingredients: this.fb.array<IngredientForm>([this.createIngredient()], Validators.required),
        steps: this.fb.array<StepForm>([this.createStep()], Validators.required),
        origin: this.fb.nonNullable.control('', Validators.maxLength(100)),
        story: this.fb.nonNullable.control('', Validators.maxLength(1000)),
        videoPath: this.fb.nonNullable.control('', Validators.maxLength(300)),
    });

    constructor() {
        if (this.editId) {
            this.loadRecipe(this.editId);
        }
    }

    private loadRecipe(id: string): void {
        this.recipeService.fetchApiRecipe(id).subscribe({
            next: recipe => {
                this.fillForm(recipe);
                this.wasPublished = recipe.status === 'PUBLISHED';
                this.loading.set(false);
            },
            error: err => {
                this.loadError.set(this.userService.getErrorMessage(err, 'Recipe could not be loaded.'));
                this.loading.set(false);
            },
        });
    }

    // bekend za prazna polja vraca null, a forma ocekuje prazan string, zato ?? ''
    private fillForm(recipe: ApiRecipe): void {
        this.form.patchValue({
            name: recipe.name,
            servings: recipe.servings,
            time: recipe.time,
            mealType: recipe.mealType,
            dishType: recipe.dishType,
            dietType: recipe.dietType,
            origin: recipe.origin ?? '',
            story: recipe.story ?? '',
        });

        this.ingredients.clear();
        for (const item of recipe.ingredients) {
            const row = this.createIngredient();
            row.setValue({ ingredient: item.ingredient, amount: item.amount, unit: item.unit || 'g' });
            this.ingredients.push(row);
        }
        if (this.ingredients.length === 0) {
            this.ingredients.push(this.createIngredient());
        }

        this.steps.clear();
        for (const step of recipe.steps) {
            const group = this.createStep();
            group.setValue({ title: step.title ?? '', description: step.description });
            this.steps.push(group);
        }
        if (this.steps.length === 0) {
            this.steps.push(this.createStep());
        }

        this.coverImage = recipe.coverImage;
    }

    get ingredients(): FormArray<IngredientForm> {
        return this.form.controls.ingredients;
    }

    private createIngredient(): IngredientForm {
        return this.fb.group({
            ingredient: this.fb.nonNullable.control('', Validators.required),
            amount: this.fb.control<number | null>(null, [Validators.min(0.01), Validators.max(10000)]),
            unit: this.fb.nonNullable.control('g'),
        });
    }

    addIngredient(): void {
        if (this.ingredients.length < MAX_INGREDIENTS) {
            this.ingredients.push(this.createIngredient());
        }
    }

    removeIngredient(index: number): void {
        if (this.ingredients.length > 1) {
            this.ingredients.removeAt(index);
        }
    }

    isIngredientInvalid(index: number, field: 'ingredient' | 'amount'): boolean {
        const control = this.ingredients.at(index).controls[field];
        return control.invalid && (control.touched || this.submitted);
    }

    get steps(): FormArray<StepForm> {
        return this.form.controls.steps;
    }

    private createStep(): StepForm {
        return this.fb.nonNullable.group({
            title: ['', [Validators.required, Validators.maxLength(80)]],
            description: ['', [Validators.required, Validators.maxLength(500)]],
        });
    }

    addStep(): void {
        if (this.steps.length < MAX_STEPS) {
            this.steps.push(this.createStep());
        }
    }

    removeStep(index: number): void {
        if (this.steps.length > 1) {
            this.steps.removeAt(index);
        }
    }

    isStepInvalid(index: number, field: 'title' | 'description'): boolean {
        const control = this.steps.at(index).controls[field];
        return control.invalid && (control.touched || this.submitted);
    }

    isInvalid(controlName: keyof typeof this.form.controls): boolean {
        const control = this.form.controls[controlName];
        return control.invalid && (control.touched || this.submitted);
    }

    hasError(controlName: keyof typeof this.form.controls, error: string): boolean {
        return this.form.controls[controlName].hasError(error);
    }

    get showCoverRequired(): boolean {
        return this.submitted && !this.coverImage;
    }

    goBack(): void {
        this.location.back();
    }

    toggleDropdown(name: MultiSelectName, event: Event): void {
        event.stopPropagation();
        this.openDropdown = this.openDropdown === name ? null : name;
    }

    closeDropdown(): void {
        this.openDropdown = null;
    }

    isSelected(name: MultiSelectName, value: string): boolean {
        return this.form.controls[name].value.includes(value);
    }

    toggleOption(name: MultiSelectName, value: string): void {
        const control = this.form.controls[name];
        const current = control.value;
        const next = current.includes(value)
            ? current.filter(item => item !== value)
            : [...current, value];
        control.setValue(next);
        control.markAsDirty();
    }

    selectedSummary(name: MultiSelectName, options: readonly SelectOption[], placeholder: string): string {
        const labels = this.selectedLabels(name, options);
        return labels.length > 0 ? labels.join(', ') : placeholder;
    }

    selectedLabels(name: MultiSelectName, options: readonly SelectOption[]): string[] {
        const selected = this.form.controls[name].value;
        return options.filter(option => selected.includes(option.value)).map(option => option.label);
    }

    private validateImage(file: File): string | null {
        if (!file.type.startsWith('image/')) return 'Please choose image files only (JPG, PNG...).';
        if (file.size > MAX_IMAGE_SIZE) return 'Each image must be smaller than 5 MB.';
        return null;
    }

    async onCoverSelected(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        this.coverError = '';
        if (!file) return;

        const error = this.validateImage(file);
        if (error) {
            this.coverError = error;
            input.value = '';
            return;
        }
        this.coverImage = await compressImage(file);
        this.cdr.markForCheck();
    }

    removeCover(input: HTMLInputElement): void {
        this.coverImage = null;
        input.value = '';
    }

    async onAdditionalSelected(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const files = Array.from(input.files ?? []);
        this.additionalError = '';
        input.value = '';

        if (this.additionalImages.length + files.length > MAX_ADDITIONAL_IMAGES) {
            this.additionalError = `You can add up to ${MAX_ADDITIONAL_IMAGES} photos.`;
            return;
        }

        for (const file of files) {
            const error = this.validateImage(file);
            if (error) {
                this.additionalError = error;
                return;
            }
        }

        const images = await Promise.all(files.map(compressImage));
        this.additionalImages = [...this.additionalImages, ...images];
        this.cdr.markForCheck();
    }

    removeAdditional(index: number): void {
        this.additionalImages = this.additionalImages.filter((_, i) => i !== index);
    }

    publish(): void {
        this.submitted = true;
        this.serverError.set('');

        if (this.form.invalid || !this.coverImage || this.saving()) {
            this.form.markAllAsTouched();
            return;
        }

        if (this.isEdit) {
            this.confirmAction = 'save';
            return;
        }
        this.save();
    }

    confirmSave(): void {
        this.confirmAction = null;
        this.save();
    }

    private save(): void {
        const request = this.buildCreateRequest('PUBLISHED');
        const result$ = this.editId
            ? this.recipeService.updateRecipe(this.editId, request)
            : this.recipeService.createRecipe(request);

        this.saving.set(true);
        result$.subscribe({
            next: saved => this.router.navigate(['/recipes', saved.id], { replaceUrl: true }),
            error: err => {
                this.saving.set(false);
                this.serverError.set(
                    this.userService.getErrorMessage(err, 'Recipe could not be saved. Please try again.'),
                );
            },
        });
    }

    requestDelete(): void {
        this.confirmAction = 'delete';
    }

    confirmDelete(): void {
        this.confirmAction = null;
        if (!this.editId) return;

        this.serverError.set('');
        this.saving.set(true);      // iskljucuje dugmad dok traje brisanje
        this.recipeService.deleteRecipe(this.editId).subscribe({
            next: () => this.router.navigateByUrl('/profile', { replaceUrl: true }),
            error: err => {
                this.saving.set(false);
                this.serverError.set(
                    this.userService.getErrorMessage(err, 'The recipe could not be deleted. Please try again.'),
                );
            },
        });
    }

    closeDialog(): void {
        this.confirmAction = null;
    }

    private buildRecipe(status: RecipeStatus): NewRecipe {
        const value = this.form.getRawValue();
        return {
            name: value.name.trim(),
            author: this.author(),
            authorUsername: this.userService.currentUser()?.username ?? '',
            servings: value.servings,
            time: value.time,
            mealType: value.mealType,
            dishType: value.dishType,
            dietType: value.dietType,
            allergens: value.allergens,
            ingredients: value.ingredients
                .filter(item => item.ingredient)
                .map(item => ({
                    ingredient: item.ingredient,
                    amount: item.amount,
                    unit: item.amount === null ? '' : item.unit,
                })),
            steps: value.steps
                .map(step => ({ title: step.title.trim(), description: step.description.trim() }))
                .filter(step => step.title || step.description),
            origin: value.origin.trim(),
            story: value.story.trim(),
            videoPath: value.videoPath.trim(),
            coverImage: this.coverImage,
            additionalImages: this.additionalImages,
            status,
        };
    }

    // izdvaja samo polja koja bekend trenutno prima (RecipeRequest.java)
    private buildCreateRequest(status: RecipeStatus): CreateRecipeRequest {
        const recipe = this.buildRecipe(status);
        return {
            name: recipe.name,
            servings: recipe.servings,
            time: recipe.time,
            mealType: recipe.mealType,
            dishType: recipe.dishType,
            dietType: recipe.dietType,
            ingredients: recipe.ingredients,
            steps: recipe.steps,
            origin: recipe.origin,
            story: recipe.story,
            coverImage: recipe.coverImage,
            status: recipe.status,
        };
    }
}