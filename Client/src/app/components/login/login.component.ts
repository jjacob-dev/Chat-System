import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class Login {
  username = '';
  password = '';
  error: string | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.error = null;
    this.authService.login(this.username, this.password).subscribe({
      next: (user) => {
        console.log('Logged in:', user);
        this.router.navigate(['/chat']);
      },
      error: (err) => {
        this.error = err.error?.error || 'Login failed';
      },
    });
  }
}
