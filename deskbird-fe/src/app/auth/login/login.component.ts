import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthStore } from '../auth.store';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  template: `
    <div class="flex align-items-center justify-content-center min-h-screen surface-ground">
      <div style="width: 400px">
        <p-card header="Deskbird Login">
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            @if (authStore.error()) {
              <p-message severity="error" [text]="authStore.error()!" styleClass="w-full mb-3" />
            }

            <div class="flex flex-column gap-2 mb-4">
              <label for="email" class="font-semibold">Email</label>
              <input
                pInputText
                id="email"
                formControlName="email"
                placeholder="admin@deskbird.com"
                class="w-full"
                [class.ng-invalid]="form.get('email')?.invalid && form.get('email')?.touched"
              />
            </div>

            <div class="flex flex-column gap-2 mb-4">
              <label for="password" class="font-semibold">Password</label>
              <p-password
                inputId="password"
                formControlName="password"
                [feedback]="false"
                [toggleMask]="true"
                styleClass="w-full"
                inputStyleClass="w-full"
              />
            </div>

            <p-button
              type="submit"
              label="Login"
              [loading]="authStore.isPending()"
              [disabled]="form.invalid"
              styleClass="w-full"
            />
          </form>
        </p-card>
      </div>
    </div>
  `,
})
export class LoginComponent {
  readonly authStore = inject(AuthStore);

  readonly form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.authStore.login({
      email: this.form.value.email!,
      password: this.form.value.password!,
    });
  }
}
