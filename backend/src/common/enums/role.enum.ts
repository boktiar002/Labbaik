export enum Role {
  ADMIN = 'ADMIN',
  LEADER = 'LEADER',
  PILGRIM = 'PILGRIM',
}

export const RoleHierarchy: Record<Role, number> = {
  [Role.ADMIN]: 3,
  [Role.LEADER]: 2,
  [Role.PILGRIM]: 1,
};