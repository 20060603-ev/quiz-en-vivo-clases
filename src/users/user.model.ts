export interface User {
    id: number;
    name: string;
    email: string;
    password_hash: string;
}

export type UserInput = Omit<User, 'id'>;