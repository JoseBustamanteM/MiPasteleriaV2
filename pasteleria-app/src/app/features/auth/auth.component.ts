import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SupabaseService } from '../../core/services/supabase.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4" style="background-color: var(--color-fondo)">
      <mat-card class="w-full max-w-sm p-6">
        <h1 class="text-2xl font-bold text-center mb-6" style="color: var(--color-cereza)">Pasteleria</h1>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <mat-form-field class="w-full mb-4" appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
          </mat-form-field>
          <mat-form-field class="w-full mb-4" appearance="outline">
            <mat-label>Contrasena</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" />
          </mat-form-field>
          <button
            mat-raised-button
            class="w-full"
            style="background-color: var(--color-cereza); color: white"
            type="submit"
            [disabled]="loading || loginForm.invalid"
          >
            @if (loading) {
              <mat-spinner diameter="20"></mat-spinner>
            } @else {
              Iniciar Sesion
            }
          </button>
        </form>
        @if (error) {
          <p class="text-red-500 text-center mt-4">{{ error }}</p>
        }
      </mat-card>
    </div>
  `,
})
export class AuthComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  loading = false;
  error = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.loginForm.value;
    try {
      await this.supabase.signIn(email!, password!);
      this.router.navigate(['/dashboard']);
    } catch {
      this.error = 'Credenciales invalidas';
    } finally {
      this.loading = false;
    }
  }
}
