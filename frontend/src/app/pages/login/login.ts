import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../user.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);

  readonly errorMessage = signal('');
  readonly loading = signal(false); // true dok čekamo odgovor bekenda

  submitted = false;
  showPassword = false;

  form = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
  });

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage.set('');

    // ne saljemo zahtev ako forma nije validna ili ako prethodni još traje
    if (this.form.invalid || this.loading()) {
      return;
    }

    const { identifier, password } = this.form.getRawValue();
    this.loading.set(true);

    // zahtev se salje tek kada uradimo subscribe()
    this.userService.login(identifier, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/');
      },
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(
          this.userService.getErrorMessage(err, 'Wrong username/email or password.'),
        );
        this.form.controls.password.reset();
      },
    });
  }
}