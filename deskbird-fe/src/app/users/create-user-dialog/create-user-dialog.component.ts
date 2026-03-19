import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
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
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { CreateUserDto } from '../../api-backend/src/models/CreateUserDto';
import { UserDto } from '../../api-backend/src/models/UserDto';
import { UsersStore } from '../users.store';

@Component({
  selector: 'app-create-user-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ButtonModule,
  ],
  template: `
    <p-dialog
      header="Add New User"
      [visible]="visible()"
      (visibleChange)="onVisibleChange($event)"
      [modal]="true"
      [style]="{ width: '450px' }"
      [draggable]="false"
    >
      <form [formGroup]="form" class="flex flex-column gap-4 pt-2">
        <div class="flex flex-column gap-2">
          <label for="create-firstName" class="font-semibold">First Name</label>
          <input
            pInputText
            id="create-firstName"
            formControlName="firstName"
            class="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="create-lastName" class="font-semibold">Last Name</label>
          <input
            pInputText
            id="create-lastName"
            formControlName="lastName"
            class="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="create-email" class="font-semibold">Email</label>
          <input
            pInputText
            id="create-email"
            formControlName="email"
            placeholder="user@deskbird.com"
            class="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="create-password" class="font-semibold">Password</label>
          <p-password
            inputId="create-password"
            formControlName="password"
            [feedback]="true"
            [toggleMask]="true"
            styleClass="w-full"
            inputStyleClass="w-full"
          />
        </div>

        <div class="flex flex-column gap-2">
          <label for="create-role" class="font-semibold">Role</label>
          <p-select
            inputId="create-role"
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
        <p-button label="Cancel" severity="secondary" (onClick)="onCancel()" />
        <p-button
          label="Create"
          [loading]="usersStore.isPending()"
          [disabled]="form.invalid"
          (onClick)="onSubmit()"
        />
      </ng-template>
    </p-dialog>
  `,
})
export class CreateUserDialogComponent {
  readonly usersStore = inject(UsersStore);

  readonly visible = input<boolean>(false);
  readonly closed = output<void>();

  readonly roleOptions: { label: string; value: UserDto.role }[] = [
    { label: 'User', value: UserDto.role.USER },
    { label: 'Admin', value: UserDto.role.ADMIN },
  ];

  readonly form = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    role: new FormControl<UserDto.role>(UserDto.role.USER, Validators.required),
  });

  onVisibleChange(visible: boolean): void {
    if (!visible) this.onCancel();
  }

  onCancel(): void {
    this.form.reset({ role: UserDto.role.USER });
    this.closed.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const payload: CreateUserDto = {
      firstName: this.form.value.firstName!,
      lastName: this.form.value.lastName!,
      email: this.form.value.email!,
      password: this.form.value.password!,
      role: this.form.value.role!,
    };

    this.usersStore.createUser(payload);
    this.onCancel();
  }
}
