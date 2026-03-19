import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { UserDto } from '../../api-backend/src/models/UserDto';
import { UpdateUserDto } from '../../api-backend/src/models/UpdateUserDto';
import { UsersStore } from '../users.store';

@Component({
  selector: 'app-edit-user-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    ButtonModule,
  ],
  template: `
    <p-dialog
      [header]="'Edit User: ' + (user()?.email ?? '')"
      [visible]="visible()"
      (visibleChange)="onVisibleChange($event)"
      [modal]="true"
      [style]="{ width: '450px' }"
      [draggable]="false"
    >
      <form [formGroup]="form" class="flex flex-column gap-4 pt-2">
        <div class="flex flex-column gap-2">
          <label for="firstName" class="font-semibold">First Name</label>
          <input pInputText id="firstName" formControlName="firstName" class="w-full" />
        </div>

        <div class="flex flex-column gap-2">
          <label for="lastName" class="font-semibold">Last Name</label>
          <input pInputText id="lastName" formControlName="lastName" class="w-full" />
        </div>

        <div class="flex flex-column gap-2">
          <label for="email" class="font-semibold">Email</label>
          <input pInputText id="email" formControlName="email" class="w-full" />
        </div>

        <div class="flex flex-column gap-2">
          <label for="role" class="font-semibold">Role</label>
          <p-select
            inputId="role"
            formControlName="role"
            [options]="roleOptions"
            optionLabel="label"
            optionValue="value"
            appendTo="body"
            styleClass="w-full"
          />
        </div>
      </form>

      <ng-template pTemplate="footer">
        <p-button
          label="Cancel"
          severity="secondary"
          (onClick)="onCancel()"
        />
        <p-button
          label="Save"
          [loading]="usersStore.isPending()"
          [disabled]="form.invalid"
          (onClick)="onSave()"
        />
      </ng-template>
    </p-dialog>
  `,
})
export class EditUserDialogComponent {
  readonly usersStore = inject(UsersStore);

  readonly user = input<UserDto | null>(null);
  readonly visible = input<boolean>(false);
  readonly closed = output<void>();

  readonly roleOptions: { label: string; value: UserDto.role }[] = [
    { label: 'Admin', value: UserDto.role.ADMIN },
    { label: 'User', value: UserDto.role.USER },
  ];

  readonly form = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl<UserDto.role>(UserDto.role.USER, Validators.required),
  });

  ngOnChanges(): void {
    const u = this.user();
    if (u) {
      this.form.patchValue({
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
      });
    }
  }

  onVisibleChange(visible: boolean): void {
    if (!visible) this.closed.emit();
  }

  onCancel(): void {
    this.closed.emit();
  }

  onSave(): void {
    if (this.form.invalid || !this.user()) return;
    const payload: UpdateUserDto = {
      firstName: this.form.value.firstName ?? undefined,
      lastName: this.form.value.lastName ?? undefined,
      email: this.form.value.email ?? undefined,
      role: this.form.value.role ?? undefined,
    };
    this.usersStore.updateUser({ id: this.user()!.id, payload });
    this.closed.emit();
  }
}
