export type UserRole = 'Admin' | 'Project Manager' | 'Team Member';
export type UserStatus = 'Active' | 'Inactive' | 'Pending';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: UserStatus;
}
