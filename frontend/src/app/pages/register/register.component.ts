import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
    AbstractControl,
    FormBuilder,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DIETARY_PREFERENCES, DietaryPreference, UserService } from '../../user.service';

// max profile image size is 1mb
const MAX_IMAGE_SIZE = 1024 * 1024;

const phoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').replace(/[\s-]/g, '');
    if (!value) return null;
    return /^(\+3816|06)\d{7,8}$/.test(value) ? null : { phone: true };
};

const passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password && confirm && password !== confirm ? { passwordsMismatch: true } : null;
};

@Component({
    selector: 'app-register',
    imports: [ReactiveFormsModule, RouterLink, DatePipe],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css',
})
export class RegisterComponent {
    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    readonly dietaryOptions = DIETARY_PREFERENCES;
    readonly today = new Date();    // for member since

    submitted = false;          // is register button clicked
    showPassword = false;

    readonly successMessage = signal('');
    readonly errorMessage = signal('');
    readonly loading = signal(false);   // true dok cekamo odgovor bekenda
    profileImage: string | null = null;
    imageError = '';
    form = this.fb.nonNullable.group(
        {
            fullName: ['', [Validators.required, Validators.maxLength(60)]],
            username: [
                '',
                [
                    Validators.required,
                    Validators.minLength(3),
                    Validators.maxLength(30),
                    Validators.pattern(/^[a-zA-Z0-9._]+$/),
                ],
            ],
            email: ['', [Validators.required, Validators.email]],
            phone: ['', [Validators.required, phoneValidator]],
            region: ['', Validators.required],
            dietaryPreference: ['NO_RESTRICTIONS' as DietaryPreference, Validators.required],
            bio: ['', Validators.maxLength(200)],
            password: [
                '',
                [
                    Validators.required,
                    Validators.minLength(8),
                    Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/),
                ],
            ],
            confirmPassword: ['', Validators.required],
        },
        { validators: passwordsMatchValidator },
    );
    isInvalid(controlName: keyof typeof this.form.controls): boolean {
        const control = this.form.controls[controlName];
        return control.invalid && (control.touched || this.submitted);
    }

    hasError(controlName: keyof typeof this.form.controls, error: string): boolean {
        return this.form.controls[controlName].hasError(error);
    }

    get showMismatch(): boolean {
        const confirm = this.form.controls.confirmPassword;
        return this.form.hasError('passwordsMismatch') && (confirm.touched || this.submitted);
    }

    // if there is no profile picture, initials will be put there
    get initials(): string {
        const name = this.form.controls.fullName.value.trim();
        if (!name) return '?';
        return name
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join('');
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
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
        reader.onload = () => (this.profileImage = reader.result as string);
        reader.readAsDataURL(file);
    }

    removeImage(fileInput: HTMLInputElement): void {
        this.profileImage = null;
        this.imageError = '';
        fileInput.value = '';
    }

    onSubmit(fileInput: HTMLInputElement): void {
        this.submitted = true;
        this.successMessage.set('');
        this.errorMessage.set('');

        // ne saljemo zahtev ako forma nije validna ili ako prethodni jos traje
        if (this.form.invalid || this.loading()) {
            this.form.markAllAsTouched();
            return;
        }
        const { confirmPassword, ...data } = this.form.getRawValue();

        this.loading.set(true);
        // zahtev se salje tek kada uradimo subscribe
        this.userService
            .register({
                ...data,
                fullName: data.fullName.trim(),
                username: data.username.trim(),
                email: data.email.trim(),
                phone: data.phone.trim(),
                region: data.region.trim(),
                profileImage: this.profileImage,
            })
            .subscribe({
                next: () => {
                    this.loading.set(false);
                    this.successMessage.set('Registered successfully!');
                    this.form.reset();
                    this.removeImage(fileInput);
                    this.submitted = false;
                },
                error: err => {
                    this.loading.set(false);
                    this.errorMessage.set(
                        this.userService.getErrorMessage(err, 'Registration failed. Please try again.'),
                    );
                },
            });
    }
}