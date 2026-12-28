import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../user.service';

const MAX_IMAGE_SIZE = 1024 * 1024;

@Component({
    selector: 'app-edit-profile',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './edit-profile.html',
    styleUrl: './edit-profile.css',
})
export class EditProfile {
    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    private router = inject(Router);

    readonly user = this.userService.currentUser;

    readonly initials = computed(() => {
        const user = this.user();
        if (!user) return '?';
        const name = user.fullName?.trim();
        if (!name) return user.username.charAt(0).toUpperCase();
        return name
            .split(/\s+/)           // razbij ime na reci
            .slice(0, 2)            // uzmi najvise prve dve reci
            .map(part => part.charAt(0).toUpperCase())
            .join('');
    });

    submitted = false;

    readonly errorMessage = signal('');
    readonly imageError = signal('');
    readonly profileImage = signal<string | null>(this.user()?.profileImage ?? null);
    readonly imageChanged = signal(false); 
    readonly saving = signal(false);        // true dok cekamo odgovor bekenda

    // forma je unapred popunjena trenutnim podacima korisnika
    form = this.fb.nonNullable.group({
        region: [this.user()?.region ?? '', [Validators.required, Validators.maxLength(60)]],
        bio: [this.user()?.bio ?? '', Validators.maxLength(200)],
    });

    isInvalid(controlName: keyof typeof this.form.controls): boolean {
        const control = this.form.controls[controlName];
        return control.invalid && (control.touched || this.submitted);
    }

    hasError(controlName: keyof typeof this.form.controls, error: string): boolean {
        return this.form.controls[controlName].hasError(error);
    }

    get hasChanges(): boolean {
        return this.form.dirty || this.imageChanged();
    }

    onImageSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        this.imageError.set('');

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.imageError.set('Please choose an image file (JPG, PNG...).');
            input.value = '';
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            this.imageError.set('Image must be smaller than 1 MB.');
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            this.profileImage.set(reader.result as string);
            this.imageChanged.set(true);
        };
        reader.readAsDataURL(file);
    }

    removeImage(fileInput: HTMLInputElement): void {
        this.profileImage.set(null);    // null na bekendu znaci "nema slike"
        this.imageError.set('');
        this.imageChanged.set(true);
        fileInput.value = '';
    }

    onSubmit(): void {
        this.submitted = true;
        this.errorMessage.set('');

        if (this.form.invalid || this.saving()) {
            this.form.markAllAsTouched();
            return;
        }

        const { region, bio } = this.form.getRawValue();

        this.saving.set(true);
        this.userService
            .updateProfile({
                region: region.trim(),
                bio: bio.trim(),
                profileImage: this.profileImage(),
            })
            .subscribe({
                next: () => {
                    this.saving.set(false);
                    this.router.navigateByUrl('/profile');
                },
                error: err => {
                    this.saving.set(false);
                    this.errorMessage.set(
                        this.userService.getErrorMessage(err, 'Profile could not be saved. Please try again.'),
                    );
                },
            });
    }
}