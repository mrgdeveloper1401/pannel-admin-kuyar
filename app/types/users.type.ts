// app/type/users.type.ts

// تایپ دیتای کاربر
export type User = {
  id: number;
  phone: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  is_staff?: boolean
};

export type UserType = {
  id: number;
  username: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone: string;
  is_verified: boolean;
  role: string;
  is_active: boolean;
  last_login: string | null;
  date_joined: string;
};

export type UserAddressType = {
  id: number;
  title: string;
  address_line: string;
  postal_code: string;
  state_id: number;
  city_id: number;
  latitude: string | null;
  longitude: string | null;
  neighborhood_id: number | null;
};

export type UserVerifyType = {
  id: number;
  nation_code: string;
  is_verify_phone_and_nation_code: boolean;
};

export type UserNotificationType = {
  id: number;
  title: string;
  content: string;
  url_link: string;
  is_read: boolean;
};

export type UserDetailsResponse = {
  user: UserType;
  addresses: UserAddressType[];
  verify: UserVerifyType[];
  notifications: UserNotificationType[];
};
