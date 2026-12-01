// inject is for dependency injection without constructor
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../user.service';

@Component({
  // name of tag for html component: <app-register></app-register>
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  message = '';
  success = false;
  submitted = false;
  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^06\d{7,8}$/)]],
    region: ['', Validators.required],
    bio: [''],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted);
  }

  onSubmit() {
    this.submitted = true;
    this.success = false;
    if (this.form.invalid) {
      this.message =
        'Fill in required fields. Email and phone have to be valid, and password must contain at least 8 characters.';
      return;
    }

    const { confirmPassword, ...user } = this.form.getRawValue();
    if (user.password !== confirmPassword) {
      this.message = 'Passwords do not match.';
      return;
    }
    const error = this.userService.register(user);
    this.success = !error;
    this.message = error ?? 'Registered successfully!';
    if (!error) {
      this.form.reset();
      this.submitted = false;
    }
  }
}