/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateUserDto = {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: CreateUserDto.role;
};
export namespace CreateUserDto {
    export enum role {
        ADMIN = 'admin',
        USER = 'user',
    }
}

