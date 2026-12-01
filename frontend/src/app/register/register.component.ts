// inject is a function for dependency injection without constructor
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../user.service';

@Component({
    // html tag for using the component: <app-register></app-register>
    selector: 'app-register',
    imports: [ReactiveFormsModule],
    templateUrl: './register.component.html', // html template
    styleUrl: './register.component.css', // css template
})
export class RegisterComponent {
    // FormBuilder injection
    private fb = inject(FormBuilder);
    // UserService injection
    private userService = inject(UserService);
    message = '';
    success = false;
    form = this.fb.nonNullable.group({
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],

        phone: ['', [Validators.required, Validators.pattern(/^06\d{7,8}$/)]],
        region: ['', Validators.required],
        bio: [''],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
    });

    onSubmit() {
        this.success = false;

        if (this.form.invalid) {
            this.message = 'Fill in required fields. Email and phone have to be valid, and password must contain at least 8 letters';
            return;
        }

        const { confirmPassword, ...user } = this.form.getRawValue();

        if (user.password !== confirmPassword) {
            this.message = 'Passwords do not match.';
            return;
        }

        const error = this.userService.register(user);
        this.success = !error;
        this.message = error ?? 'Registered sucessfully!';
        
        if (!error) this.form.reset();
    }
}