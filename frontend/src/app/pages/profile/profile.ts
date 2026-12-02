import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DIETARY_PREFERENCES, UserService } from '../../user.service';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private userService = inject(UserService);
  private router = inject(Router);
  readonly user = this.userService.currentUser;
  // initials are if a user does not have a picture
  readonly initials = computed(() => {
    const user = this.user();
    if (!user) return '?';
    const name = user.fullName?.trim();
    if (!name) return user.username.charAt(0).toUpperCase();
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  });

  readonly dietaryLabel = computed(() => {
    const value = this.user()?.dietaryPreference;
    return DIETARY_PREFERENCES.find(option => option.value === value)?.label ?? 'No restrictions';
  });

  readonly addedRecipesCount = 0;
  readonly savedRecipesCount = 0;

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}