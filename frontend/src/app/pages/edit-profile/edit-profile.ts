import { Component, computed, inject } from '@angular/core';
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

    submitted = false;      // da li je korisnik kliknuo "Save changes"
    errorMessage = '';
    imageError = '';
    profileImage: string | null = this.user()?.profileImage ?? null;
    imageChanged = false;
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
        return this.form.dirty || this.imageChanged;
    }

    onImageSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        this.imageError = '';

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.imageError = 'Please choose an image file (JPG, PNG...).';
            input.value = '';
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            this.imageError = 'Image must be smaller than 1 MB.';
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            this.profileImage = reader.result as string;
            this.imageChanged = true;
        };
        reader.readAsDataURL(file);
    }

    removeImage(fileInput: HTMLInputElement): void {
        this.profileImage = null;
        this.imageError = '';
        this.imageChanged = true;
        fileInput.value = '';
    }

    onSubmit(): void {
        this.submitted = true;
        this.errorMessage = '';

        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const { region, bio } = this.form.getRawValue();
        const error = this.userService.updateProfile({
            region: region.trim(),
            bio: bio.trim(),
            profileImage: this.profileImage,
        });

        if (error) {
            this.errorMessage = error;
            return;
        }

        this.router.navigateByUrl('/profile');
    }
}