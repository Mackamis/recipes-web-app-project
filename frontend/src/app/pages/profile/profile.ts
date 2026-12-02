import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private userService = inject(UserService);
  private router = inject(Router);
  readonly user = this.userService.currentUser;
  readonly initial = computed(() => this.user()?.username.charAt(0).toUpperCase() ?? '?');
  readonly recipeCount = 0;

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}