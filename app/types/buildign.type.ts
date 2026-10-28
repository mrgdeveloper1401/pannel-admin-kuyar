// app/types/buildings.type.ts
export type BuildingType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  name: string;
  creator_user_id: number;
  city_id: number;
  address: string;
  postal_code: string;
  latitude: string | null;
  longitude: string | null;
  total_floors: number;
  total_units: number;
  rules_text: string;
  neighborhood: number;
  is_accept: boolean;
};

export type updateBuildignType = {
  id: number;
  is_active: boolean;
  name: string;
  creator_user_id: number;
  city_id: number;
  address: string;
  postal_code: string;
  latitude: string;
  longitude: string;
  total_floors: number;
  total_units: number;
  rules_text: string;
  neighborhood: number;
  is_accept: boolean;
};

export type BuildingsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: BuildingType[];
};

export type BuildingUnitType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  unit_number: string;
  floor: number;
  area_sqm: string;
  building: number;
};

export type BuildingUnitsResponse = BuildingUnitType[];

export type RedFlagType = {
  id: number;
  created_at: string;
  updated_at: string;
  reporter_user_id: number;
  reason: string;
  severity: number;
  description: string;
  is_reviewed: boolean;
  is_valid: boolean;
  reviewed_by_user_id: number | null;
  reviewed_at: string | null;
  building: number;
};

export type MembershipType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  building: number;
  unit: number;
  user_id: number;
  role: "OWNER" | "TENANT" | "MANAGER";
  status: "PENDING" | "APPROVED" | "REJECTED" | "LEFT";
  approved_by_user_id: number | null;
  approved_at: string | null;
};

export type ParkingSettingType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  unit: number;
  default_spots_per_unit: number;
  guest_spot_count: number;
};

export type ParkingReservationType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  unit: number;
  reserver_user_id: number;
  starts_at: string;
  ends_at: string;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
  note: string | null;
  cancelled_at: string | null;
  is_guest: boolean;
};
