import { Component, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import {
    FormArray,
    FormBuilder,
    FormGroup,
    FormControl,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../user.service';
import { RecipeService } from '../../recipes/recipe.service';
import {
    ALLERGENS,
    DIET_TYPES,
    DISH_TYPES,
    INGREDIENT_OPTIONS,
    MEAL_TYPES,
    RecipeStatus,
    SavedRecipe,
    SelectOption,
    UNITS,
} from '../../recipes/recipe-details.model';

// Maksimalna velicina jedne fotografije koju korisnik izabere: 5 MB.
// Slika se posle smanjuje (vidi compressImage), pa u localStorage ide mnogo manje.
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
// Najvise dodatnih fotografija po receptu
const MAX_ADDITIONAL_IMAGES = 6;
// Najvise koraka pripreme i sastojaka
const MAX_STEPS = 30;
const MAX_INGREDIENTS = 40;
// Duza stranica slike posle smanjivanja (u pikselima) i kvalitet JPEG-a (0-1)
const MAX_IMAGE_DIMENSION = 1000;
const JPEG_QUALITY = 0.75;

// Poruka kada recept ne moze da se sacuva jer je localStorage pun
const STORAGE_FULL_MESSAGE =
    'Your recipe could not be saved because browser storage is full. Try fewer or smaller photos.';

// Ime padajuceg menija sa vise izbora (multi-select) - za sada samo alergeni
type MultiSelectName = 'allergens';

// Jedan sastojak u formi: namirnica, kolicina i merna jedinica
type IngredientForm = FormGroup<{
    ingredient: FormControl<string>;
    amount: FormControl<number | null>;
    unit: FormControl<string>;
}>;

// Jedan korak pripreme u formi: grupa sa dva polja (naslov i opis)
type StepForm = FormGroup<{
    title: FormControl<string>;
    description: FormControl<string>;
}>;

// Cita fajl kao base64 data URL. Vraca Promise, da bismo mogli da sacekamo vise fajlova.
function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

// Ucitava sliku iz data URL-a u <img> element (potreban je za crtanje na canvas)
function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Could not load image.'));
        image.src = src;
    });
}

// Smanjuje sliku i pretvara je u JPEG, da bi recept stao u localStorage (~5 MB ukupno).
// Fotografija sa telefona od 3 MB posle ovoga ima obicno oko 100-200 KB.
async function compressImage(file: File): Promise<string> {
    const original = await readAsDataUrl(file);
    const image = await loadImage(original);

    // Faktor smanjenja: duza stranica postaje najvise MAX_IMAGE_DIMENSION.
    // Math.min(1, ...) -> male slike se NE uvecavaju.
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);

    // Crtamo sliku na nevidljivo platno (canvas) u novoj velicini
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
        return original; // ako canvas nije dostupan, cuvamo original
    }

    // Bela pozadina: JPEG nema providnost, pa bi providni delovi PNG-a bili crni
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

@Component({
    selector: 'app-add-recipe',
    imports: [ReactiveFormsModule],
    templateUrl: './add-recipe.html',
    styleUrl: './add-recipe.css',
    // Osluskujemo klik bilo gde na stranici i taster Escape,
    // da bismo zatvorili otvoren padajuci meni (kao pravi dropdown)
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

    // Liste opcija za padajuce menije (za sada mokovane konstante)
    readonly mealTypes = MEAL_TYPES;
    readonly dishTypes = DISH_TYPES;
    readonly dietTypes = DIET_TYPES;
    readonly allergenOptions = ALLERGENS;
    readonly ingredientOptions = INGREDIENT_OPTIONS;
    readonly units = UNITS;

    // Autor je ulogovani korisnik - ne unosi se rucno
    readonly author = computed(() => {
        const user = this.userService.currentUser();
        return user?.fullName || user?.username || '';
    });

    readonly maxSteps = MAX_STEPS;
    readonly maxIngredients = MAX_INGREDIENTS;

    // ===== Stanje stranice =====
    submitted = false;                      // kliknuto "Publish recipe"
    successMessage = '';                    // poruka posle cuvanja nacrta
    errorMessage = '';                      // greska pri cuvanju (npr. pun localStorage)
    coverImage: string | null = null;       // glavna fotografija (base64)
    coverError = '';
    additionalImages: string[] = [];        // dodatne fotografije (base64)
    additionalError = '';
    openDropdown: MultiSelectName | null = null; // koji multi-select je trenutno otvoren

    // ===== Reaktivna forma =====
    // Polja "servings" i "time" su number | null: prazno polje daje null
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
        // Multi-select polje cuva niz izabranih vrednosti
        allergens: this.fb.nonNullable.control<string[]>([]),
        // Sastojci: FormArray (niz) redova. Na pocetku postoji jedan prazan red.
        // Validators.required na nizu -> mora postojati bar jedan sastojak.
        ingredients: this.fb.array<IngredientForm>([this.createIngredient()], Validators.required),
        // Koraci pripreme: FormArray (niz) grupa. Na pocetku postoji jedan prazan korak.
        // Validators.required na nizu -> mora postojati bar jedan korak.
        steps: this.fb.array<StepForm>([this.createStep()], Validators.required),
        origin: this.fb.nonNullable.control('', Validators.maxLength(100)),
        story: this.fb.nonNullable.control('', Validators.maxLength(1000)),
        videoPath: this.fb.nonNullable.control('', Validators.maxLength(300)),
    });

    // ======================================================================
    // Sastojci (FormArray)
    // ======================================================================

    // Kratak pristup nizu sastojaka iz sablona
    get ingredients(): FormArray<IngredientForm> {
        return this.form.controls.ingredients;
    }

    // Pravi jedan prazan red za sastojak.
    // Namirnica je obavezna, a kolicina nije (prazna kolicina = "po ukusu", npr. so).
    // Jedinica na pocetku je 'g' i koristi se samo kad je kolicina upisana.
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

    // Uklanja red; poslednji red se ne moze ukloniti (recept mora imati bar jedan sastojak)
    removeIngredient(index: number): void {
        if (this.ingredients.length > 1) {
            this.ingredients.removeAt(index);
        }
    }

    // Da li prikazati gresku za polje u redu sastojka
    isIngredientInvalid(index: number, field: 'ingredient' | 'amount'): boolean {
        const control = this.ingredients.at(index).controls[field];
        return control.invalid && (control.touched || this.submitted);
    }

    // ======================================================================
    // Koraci pripreme (FormArray)
    // ======================================================================

    // Kratak pristup nizu koraka iz sablona: form.controls.steps
    get steps(): FormArray<StepForm> {
        return this.form.controls.steps;
    }

    // Pravi jednu praznu grupu za korak (naslov i opis su obavezni)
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

    // Uklanja korak; poslednji korak se ne moze ukloniti (recept mora imati bar jedan)
    removeStep(index: number): void {
        if (this.steps.length > 1) {
            this.steps.removeAt(index);
        }
    }

    // Da li prikazati gresku za polje unutar koraka (index = redni broj koraka)
    isStepInvalid(index: number, field: 'title' | 'description'): boolean {
        const control = this.steps.at(index).controls[field];
        return control.invalid && (control.touched || this.submitted);
    }

    // Polje je nevalidno i greska se prikazuje kad ga je korisnik napustio
    // (touched) ili kad je pokusao da objavi recept
    isInvalid(controlName: keyof typeof this.form.controls): boolean {
        const control = this.form.controls[controlName];
        return control.invalid && (control.touched || this.submitted);
    }

    hasError(controlName: keyof typeof this.form.controls, error: string): boolean {
        return this.form.controls[controlName].hasError(error);
    }

    // Glavna fotografija je obavezna za objavljivanje
    get showCoverRequired(): boolean {
        return this.submitted && !this.coverImage;
    }

    goBack(): void {
        this.location.back();
    }

    // ======================================================================
    // Padajuci meni sa vise izbora (alergeni)
    // ======================================================================

    // Otvara meni, ili ga zatvara ako je vec otvoren
    toggleDropdown(name: MultiSelectName, event: Event): void {
        // stopPropagation: klik ne sme da stigne do document:click, koji bi ga odmah zatvorio
        event.stopPropagation();
        this.openDropdown = this.openDropdown === name ? null : name;
    }

    closeDropdown(): void {
        this.openDropdown = null;
    }

    isSelected(name: MultiSelectName, value: string): boolean {
        return this.form.controls[name].value.includes(value);
    }

    // Dodaje ili uklanja vrednost iz niza izabranih vrednosti
    toggleOption(name: MultiSelectName, value: string): void {
        const control = this.form.controls[name];
        const current = control.value;
        // Uvek pravimo NOV niz, ne menjamo postojeci
        const next = current.includes(value)
            ? current.filter(item => item !== value)
            : [...current, value];
        control.setValue(next);
        control.markAsDirty();
    }

    // Tekst na dugmetu menija: izabrane stavke ili placeholder
    selectedSummary(name: MultiSelectName, options: readonly SelectOption[], placeholder: string): string {
        const labels = this.selectedLabels(name, options);
        return labels.length > 0 ? labels.join(', ') : placeholder;
    }

    // Labele izabranih vrednosti
    selectedLabels(name: MultiSelectName, options: readonly SelectOption[]): string[] {
        const selected = this.form.controls[name].value;
        return options.filter(option => selected.includes(option.value)).map(option => option.label);
    }

    // ======================================================================
    // Fotografije
    // ======================================================================

    // Proverava jedan fajl; vraca poruku o gresci ili null ako je fajl u redu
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
        // Slika se smanjuje pre cuvanja (zbog ogranicenja localStorage)
        this.coverImage = await compressImage(file);
    }

    removeCover(input: HTMLInputElement): void {
        this.coverImage = null;
        input.value = '';
    }

    async onAdditionalSelected(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        // input.files nije pravi niz, pa ga pretvaramo sa Array.from
        const files = Array.from(input.files ?? []);
        this.additionalError = '';
        input.value = ''; // da bi isti fajl mogao ponovo da se izabere

        if (this.additionalImages.length + files.length > MAX_ADDITIONAL_IMAGES) {
            this.additionalError = `You can add up to ${MAX_ADDITIONAL_IMAGES} photos.`;
            return;
        }

        // Ako je bilo koji fajl neispravan, ne dodajemo nijedan
        for (const file of files) {
            const error = this.validateImage(file);
            if (error) {
                this.additionalError = error;
                return;
            }
        }

        // Promise.all ceka da se SVE slike procitaju i smanje
        const images = await Promise.all(files.map(compressImage));
        this.additionalImages = [...this.additionalImages, ...images];
    }

    removeAdditional(index: number): void {
        this.additionalImages = this.additionalImages.filter((_, i) => i !== index);
    }

    // ======================================================================
    // Cuvanje
    // ======================================================================

    // "Publish recipe": sva obavezna polja i glavna fotografija moraju biti popunjeni
    publish(): void {
        this.submitted = true;
        this.successMessage = '';
        this.errorMessage = '';

        if (this.form.invalid || !this.coverImage) {
            this.form.markAllAsTouched();
            return;
        }

        const saved = this.save('PUBLISHED');
        // null znaci da upis u localStorage nije uspeo - korisnik ostaje na formi
        if (!saved) {
            this.errorMessage = STORAGE_FULL_MESSAGE;
            return;
        }
        // Posle objavljivanja otvaramo stranicu novog recepta
        this.router.navigate(['/recipes', saved.id]);
    }

    // "Save draft": nacrt moze biti nepotpun, ali mora imati bar naziv
    saveDraft(): void {
        this.successMessage = '';
        this.errorMessage = '';
        const name = this.form.controls.name;
        if (name.invalid) {
            name.markAsTouched();
            return;
        }

        if (!this.save('DRAFT')) {
            this.errorMessage = STORAGE_FULL_MESSAGE;
            return;
        }
        this.successMessage = 'Draft saved. You can finish it later.';
    }

    // Zajednicki deo: skuplja podatke iz forme i salje ih servisu.
    // Vraca sacuvan recept ili null ako cuvanje nije uspelo.
    private save(status: RecipeStatus): SavedRecipe | null {
        const value = this.form.getRawValue();
        return this.recipeService.addRecipe({
            name: value.name.trim(),
            author: this.author(),
            authorUsername: this.userService.currentUser()?.username ?? '',
            servings: value.servings,
            time: value.time,
            mealType: value.mealType,
            dishType: value.dishType,
            dietType: value.dietType,
            allergens: value.allergens,
            // Iz sastojaka izbacujemo prazne redove (npr. u nacrtu).
            // Kad kolicina nije upisana, ne cuvamo ni jedinicu.
            ingredients: value.ingredients
                .filter(item => item.ingredient)
                .map(item => ({
                    ingredient: item.ingredient,
                    amount: item.amount,
                    unit: item.amount === null ? '' : item.unit,
                })),
            // Prazne korake (npr. u nacrtu) ne cuvamo
            steps: value.steps
                .map(step => ({ title: step.title.trim(), description: step.description.trim() }))
                .filter(step => step.title || step.description),
            origin: value.origin.trim(),
            story: value.story.trim(),
            videoPath: value.videoPath.trim(),
            coverImage: this.coverImage,
            additionalImages: this.additionalImages,
            status,
        });
    }
}
