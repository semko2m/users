import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService } from 'primeng/api';
import { AuthStore } from '../../auth/auth.store';
import { UsersStore } from '../users.store';
import { UserDto } from '../../api-backend/src/models/UserDto';
import { EditUserDialogComponent } from '../edit-user-dialog/edit-user-dialog.component';
import { CreateUserDialogComponent } from '../create-user-dialog/create-user-dialog.component';
import { ProfileDialogComponent } from '../profile-dialog/profile-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ConfirmationService],
  imports: [
    DatePipe,
    FormsModule,
    TableModule,
    ButtonModule,
    TagModule,
    InputTextModule,
    SelectModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    EditUserDialogComponent,
    CreateUserDialogComponent,
    ProfileDialogComponent,
  ],
  styles: [`
    :host { display: block; min-height: 100vh; background: var(--surface-ground); }

    .topbar {
      background: var(--surface-0);
      border-bottom: 1px solid var(--surface-border);
      padding: 0 2rem;
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .topbar-brand { font-weight: 700; font-size: 1.1rem; color: var(--primary-color); letter-spacing: -0.3px; }
    .topbar-actions { display: flex; align-items: center; gap: 0.5rem; }

    .page { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1.75rem;
    }
    .page-title { font-size: 1.5rem; font-weight: 700; margin: 0 0 0.25rem; color: var(--text-color); }
    .page-subtitle { font-size: 0.875rem; color: var(--text-color-secondary); margin: 0; }

    .card {
      background: var(--surface-0);
      border: 1px solid var(--surface-border);
      border-radius: 10px;
      overflow: hidden;
    }

    .filter-bar {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--surface-border);
    }
    .filter-bar .search-input { flex: 1; max-width: 320px; }
    .filter-bar .spacer { flex: 1; }
    .filter-bar .count-badge {
      font-size: 0.8rem;
      color: var(--text-color-secondary);
      background: var(--surface-100);
      padding: 0.25rem 0.65rem;
      border-radius: 20px;
      border: 1px solid var(--surface-border);
      white-space: nowrap;
    }
  `],
  template: `
    <p-toast />
    <p-confirmDialog />

    <!-- Top Navigation Bar -->
    <div class="topbar">
      <span class="topbar-brand">deskbird</span>
      <div class="topbar-actions">
        <p-button
          [label]="currentUserLabel()"
          icon="pi pi-user"
          severity="secondary"
          size="small"
          [text]="true"
          (onClick)="openProfile()"
        />
        <p-button
          label="Logout"
          icon="pi pi-sign-out"
          severity="secondary"
          size="small"
          [text]="true"
          (onClick)="authStore.logout()"
        />
      </div>
    </div>

    <!-- Page Content -->
    <div class="page">

      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Users</h1>
          <p class="page-subtitle">Manage your team members and their roles</p>
        </div>
        @if (isAdmin()) {
          <p-button
            label="Add User"
            icon="pi pi-plus"
            (onClick)="openCreate()"
          />
        }
      </div>

      <!-- Card: Filters + Table -->
      <div class="card">

        <!-- Filter Bar -->
        <div class="filter-bar">
          <input
            pInputText
            class="search-input"
            placeholder="Search by name or email…"
            [ngModel]="usersStore.searchQuery()"
            (ngModelChange)="usersStore.setSearchQuery($event)"
          />
          <p-select
            [options]="roleFilterOptions"
            optionLabel="label"
            optionValue="value"
            [ngModel]="usersStore.roleFilter()"
            (ngModelChange)="usersStore.setRoleFilter($event)"
            styleClass="w-9rem"
          />
          <div class="spacer"></div>
          <span class="count-badge">
            {{ usersStore.filteredUsers().length }} / {{ usersStore.users().length }} users
          </span>
        </div>

        <!-- Table -->
        <p-table
          [value]="usersStore.filteredUsers()"
          [loading]="usersStore.isPending()"
          [tableStyle]="{ 'min-width': '50rem' }"
        >
          <ng-template pTemplate="header">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              @if (isAdmin()) {
                <th style="width: 100px; text-align: right">Actions</th>
              }
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-user>
            <tr>
              <td>
                <div style="font-weight: 500">{{ user.firstName }} {{ user.lastName }}</div>
              </td>
              <td style="color: var(--text-color-secondary)">{{ user.email }}</td>
              <td>
                <p-tag
                  [value]="user.role"
                  [severity]="user.role === 'admin' ? 'danger' : 'info'"
                />
              </td>
              <td style="color: var(--text-color-secondary)">{{ user.createdAt | date: 'mediumDate' }}</td>
              @if (isAdmin()) {
                <td>
                  <div style="display: flex; justify-content: flex-end; gap: 0.5rem">
                    <p-button
                      icon="pi pi-pencil"
                      size="small"
                      severity="secondary"
                      [text]="true"
                      [rounded]="true"
                      pTooltip="Edit"
                      (onClick)="openEdit(user)"
                    />
                    <p-button
                      icon="pi pi-trash"
                      size="small"
                      severity="danger"
                      [text]="true"
                      [rounded]="true"
                      pTooltip="Delete"
                      (onClick)="confirmDelete(user)"
                    />
                  </div>
                </td>
              }
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td [attr.colspan]="isAdmin() ? 5 : 4" style="text-align: center; padding: 3rem; color: var(--text-color-secondary)">
                <i class="pi pi-users" style="font-size: 2rem; display: block; margin-bottom: 0.75rem; opacity: 0.4"></i>
                No users match your filter.
              </td>
            </tr>
          </ng-template>
        </p-table>

      </div>
    </div>

    <!-- Dialogs -->
    <app-edit-user-dialog
      [user]="selectedUser()"
      [visible]="editDialogVisible()"
      (closed)="closeEditDialog()"
    />
    <app-create-user-dialog
      [visible]="createDialogVisible()"
      (closed)="createDialogVisible.set(false)"
    />
    <app-profile-dialog
      [visible]="profileDialogVisible()"
      (closed)="profileDialogVisible.set(false)"
    />
  `,
})
export class UserListComponent implements OnInit {
  readonly authStore = inject(AuthStore);
  readonly usersStore = inject(UsersStore);
  private readonly confirmationService = inject(ConfirmationService);

  readonly selectedUser = signal<UserDto | null>(null);
  readonly editDialogVisible = signal(false);
  readonly createDialogVisible = signal(false);
  readonly profileDialogVisible = signal(false);

  readonly roleFilterOptions = [
    { label: 'All Roles', value: 'all' },
    { label: 'Admin', value: UserDto.role.ADMIN },
    { label: 'User', value: UserDto.role.USER },
  ];

  get isAdmin(): () => boolean {
    return () => this.authStore.currentUser()?.role === 'admin';
  }

  currentUserLabel(): string {
    const u = this.authStore.currentUser();
    return u ? `${u.email} (${u.role})` : '';
  }

  ngOnInit(): void {
    this.usersStore.loadUsers();
  }

  openCreate(): void {
    this.createDialogVisible.set(true);
  }

  openEdit(user: UserDto): void {
    this.selectedUser.set(user);
    this.editDialogVisible.set(true);
  }

  closeEditDialog(): void {
    this.editDialogVisible.set(false);
    this.selectedUser.set(null);
  }

  openProfile(): void {
    this.profileDialogVisible.set(true);
  }

  confirmDelete(user: UserDto): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete <strong>${user.email}</strong>?`,
      header: 'Delete User',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.usersStore.deleteUser(user.id),
    });
  }
}
