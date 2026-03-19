import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnChanges,
  output,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { AuthStore } from '../../auth/auth.store';
import { UpdateProfileDto } from '../../api-backend/src/models/UpdateProfileDto';

@Component({
  selector: 'app-profile-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DialogModule, InputTextModule, ButtonModule],
  template: `
    <p-dialog
      header="My Profile"
      [visible]="visible()"
      (visibleChange)="onVisibleChange($event)"
      [modal]="true"
      [style]="{ width: '420px' }"
      [draggable]="false"
    >
      <form [formGroup]="form" class="flex flex-column gap-4 pt-2">
        <div class="flex flex-column gap-2">
          <label for="profile-firstName" class="font-semibold">First Name</label>
          <input
            pInputText
            id="profile-firstName"
            formControlName="firstName"
            class="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="profile-lastName" class="font-semibold">Last Name</label>
          <input
            pInputText
            id="profile-lastName"
            formControlName="lastName"
            class="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="profile-email" class="font-semibold">Email</label>
          <input
            pInputText
            id="profile-email"
            formControlName="email"
            class="w-full"
          />
        </div>
      </form>

      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" (onClick)="onCancel()" />
        <p-button
          label="Save"
          [loading]="authStore.isPending()"
          [disabled]="form.invalid || form.pristine"
          (onClick)="onSave()"
        />
      </ng-template>
    </p-dialog>
  `,
})
export class ProfileDialogComponent implements OnChanges {
  readonly authStore = inject(AuthStore);

  readonly visible = input<boolean>(false);
  readonly closed = output<void>();

  readonly form = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  ngOnChanges(): void {
    if (this.visible()) {
      const user = this.authStore.currentUser();
      if (user) {
        this.form.reset({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        });
      }
    }
  }

  onVisibleChange(visible: boolean): void {
    if (!visible) this.onCancel();
  }

  onCancel(): void {
    this.closed.emit();
  }

  onSave(): void {
    if (this.form.invalid || this.form.pristine) return;

    const payload: UpdateProfileDto = {
      firstName: this.form.value.firstName ?? undefined,
      lastName: this.form.value.lastName ?? undefined,
      email: this.form.value.email ?? undefined,
    };

    this.authStore.updateProfile(payload);
    this.closed.emit();
  }
}
