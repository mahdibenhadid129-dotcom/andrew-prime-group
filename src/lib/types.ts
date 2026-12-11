export type VehicleStatus = "available" | "pending" | "sold";
export type LeadStatus = "new" | "contacted" | "sold";
export type LeadSource = "financing" | "vehicle_inquiry" | "contact";

export interface SiteSettings {
  id: number;
  dealership_name: string;
  tagline: string;
  phone_display: string;
  phone_tel: string;
  whatsapp_number: string;
  email: string;
  social_handle: string;
  logo_url: string;
  hero_bg_url: string;

  hero_headline_line1: string;
  hero_headline_line2: string;
  hero_headline_line3_prefix: string;
  hero_headline_accent: string;
  hero_subtitle: string;
  hero_tagline_line: string;

  claim_verified_business_text: string;
  claim_verified_business_visible: boolean;

  claim_down_payments_text: string;
  claim_down_payments_visible: boolean;

  claim_fast_deals_text: string;
  claim_fast_deals_visible: boolean;

  claim_immediate_pickup_text: string;
  claim_immediate_pickup_visible: boolean;

  claim_easy_approval_text: string;
  claim_easy_approval_visible: boolean;

  claim_excellence_guaranteed_text: string;
  claim_excellence_guaranteed_visible: boolean;

  claim_warranty_text: string;
  claim_warranty_visible: boolean;

  disclaimer_text: string;
  hide_sold_vehicles: boolean;
  updated_at?: string;
}

export interface Vehicle {
  id: string;
  name: string;
  year: number;
  make: string;
  model: string;
  full_price: number;
  down_payment: number;
  monthly_payment: number | null;
  loan_term: string | null;
  specs_line: string;
  mileage: string;
  transmission: string;
  engine: string;
  drivetrain: string;
  exterior_color: string;
  interior_color: string;
  vin: string;
  images: string[];
  is_featured: boolean;
  status: VehicleStatus;
  is_sample: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Lead {
  id: string;
  full_name: string;
  name?: string | null;
  phone: string;
  email: string;
  message: string;
  vehicle_id?: string | null;
  vehicle_title?: string | null;
  vehicle_name?: string | null;
  source?: LeadSource;
  status: LeadStatus;
  created_at: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  vehicle_purchased: string;
  location: string;
  quote: string;
  rating: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface StorefrontData {
  settings: SiteSettings;
  vehicles: Vehicle[];
  testimonials: Testimonial[];
  usingFallbackData: boolean;
}
