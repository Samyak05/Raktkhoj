export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type Gender = "male" | "female" | "other";
export type ResponseStatus = "accepted" | "notified" | "declined" | "ineligible";

export interface OtpSent { message: string; dev_otp?: string }
export interface TokenOut { access_token: string; token_type: string; has_donor_profile: boolean }

export interface DonorCreate {
  name: string; blood_group: BloodGroup; gender: Gender; lat: number; lng: number;
  city?: string; last_donation_date?: string; consent: boolean;
}
export interface DonorUpdate {
  name?: string; lat?: number; lng?: number; city?: string;
  last_donation_date?: string; available?: boolean;
}
export interface DonorOut {
  id: number; name: string; blood_group: BloodGroup; gender: Gender; city?: string;
  lat: number; lng: number; last_donation_date?: string; available: boolean;
  eligible: boolean; next_eligible_date?: string;
}
export interface IncomingRequest {
  request_id: number; blood_group: BloodGroup; units: number; hospital_name?: string;
  message: string; distance_km: number; status: ResponseStatus; created_at: string;
}

export interface BloodBank {
  id: number; name: string; address: string; city: string; phone: string;
  distance_km: number; units_available: number;
}
export interface BankSearch {
  blood_group: BloodGroup; banks: BloodBank[]; suggest_donor_search: boolean; hint?: string;
}

export interface RequestBody {
  patient_name: string; patient_age: number; patient_gender: Gender; blood_group: BloodGroup;
  units: number; lat: number; lng: number; hospital_name?: string; contact_phone?: string;
  extra_message?: string; radius_km?: number;
}
export interface MessagePreview { message: string; compatible_groups: BloodGroup[]; matching_donors: number }
export interface RequestOut {
  id: number; patient_name: string; blood_group: BloodGroup; units: number;
  status: "open" | "fulfilled"; message: string; created_at: string; notified_count: number;
}
export interface DonorCard {
  donor_id: number; name: string; blood_group: BloodGroup; city?: string; distance_km: number;
  status: ResponseStatus; phone?: string; whatsapp_link?: string; call_link?: string;
}
export interface RespondOut {
  status: ResponseStatus; message: string; requester_phone?: string; whatsapp_link?: string;
}
