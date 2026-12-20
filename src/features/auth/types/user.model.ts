/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { IAddress } from '@/features/auth/types/address.model';

type UserStatus = 'pending_verification' | 'active' | 'suspended';

export interface IUser {
  profile: {
    name: string;
    email: string;
    address: IAddress[];
    phone: string;
    profile_img: string;
  };
  password: string;
  status: UserStatus;
  cg_id: string;
}
