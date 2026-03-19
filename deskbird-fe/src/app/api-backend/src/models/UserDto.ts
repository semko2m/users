/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UserDto = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserDto.role;
    createdAt: string;
    updatedAt: string;
};
export namespace UserDto {
    export enum role {
        ADMIN = 'admin',
        USER = 'user',
    }
}

