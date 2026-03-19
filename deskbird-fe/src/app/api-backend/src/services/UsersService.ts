/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Observable } from 'rxjs';
import type { CreateUserDto } from '../models/CreateUserDto';
import type { UpdateProfileDto } from '../models/UpdateProfileDto';
import type { UpdateUserDto } from '../models/UpdateUserDto';
import type { UserDto } from '../models/UserDto';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
@Injectable({
    providedIn: 'root',
})
export class UsersService {
    constructor(public readonly http: HttpClient) {}
    /**
     * Get all users
     * @returns UserDto
     * @throws ApiError
     */
    public usersControllerFindAll(): Observable<Array<UserDto>> {
        return __request(OpenAPI, this.http, {
            method: 'GET',
            url: '/api/users',
        });
    }
    /**
     * Create user (admin only)
     * @param requestBody
     * @returns UserDto
     * @throws ApiError
     */
    public usersControllerCreate(
        requestBody: CreateUserDto,
    ): Observable<UserDto> {
        return __request(OpenAPI, this.http, {
            method: 'POST',
            url: '/api/users',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update own profile (any authenticated user)
     * @param requestBody
     * @returns UserDto
     * @throws ApiError
     */
    public usersControllerUpdateProfile(
        requestBody: UpdateProfileDto,
    ): Observable<UserDto> {
        return __request(OpenAPI, this.http, {
            method: 'PATCH',
            url: '/api/users/me',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update user (admin only)
     * @param id
     * @param requestBody
     * @returns UserDto
     * @throws ApiError
     */
    public usersControllerUpdate(
        id: string,
        requestBody: UpdateUserDto,
    ): Observable<UserDto> {
        return __request(OpenAPI, this.http, {
            method: 'PATCH',
            url: '/api/users/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete user (admin only, soft delete)
     * @param id
     * @returns void
     * @throws ApiError
     */
    public usersControllerRemove(
        id: string,
    ): Observable<void> {
        return __request(OpenAPI, this.http, {
            method: 'DELETE',
            url: '/api/users/{id}',
            path: {
                'id': id,
            },
        });
    }
}
