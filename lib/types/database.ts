import { TERMIN_STARTS, type TerminStart } from '@/lib/data/termine';

/**
 * Database type definitions for Supabase
 *
 * These types match the schema defined in supabase/migrations/001_create_waitlist_signups.sql
 */

// Enum types
export type TourDuration = 'one_day' | 'weekend' | 'one_week';

export type InterestType = 'hike' | 'bike' | 'e_bike' | 'women_only' | 'coffee_farm';

export type FitnessLevel = 'beginner' | 'moderate';

export type TravelTimeline = 'next_3_months' | 'next_6_months' | 'later';

// Database row type
export interface WaitlistSignup {
  id: string;
  created_at: string;
  email: string;
  tour_duration: TourDuration;
  interest_types: InterestType[];
  fitness_level: FitnessLevel;
  travel_timeline: TravelTimeline;
  notes: string | null;
}

// Insert type (without auto-generated fields)
export interface WaitlistSignupInsert {
  email: string;
  tour_duration: TourDuration;
  interest_types: InterestType[];
  fitness_level: FitnessLevel;
  travel_timeline: TravelTimeline;
  notes?: string | null;
}

// Form data type (matches API request body)
export interface WaitlistFormData {
  email: string;
  tourDuration: TourDuration;
  interestTypes: InterestType[];
  fitnessLevel: FitnessLevel;
  travelTimeline: TravelTimeline;
}

// API response types
export interface ApiSuccessResponse {
  success: true;
  data: {
    message: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: string;
}

export type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

// Contact form types
export type ContactSubject = 'general' | 'tour' | 'custom' | 'feedback';

// Database row type for contact submissions
export interface ContactSubmission {
  id: string;
  created_at: string;
  email: string;
  name: string;
  subject: ContactSubject | null;
  message: string;
  locale: string;
}

// Insert type (without auto-generated fields)
export interface ContactSubmissionInsert {
  email: string;
  name: string;
  subject?: ContactSubject | null;
  message: string;
  locale: string;
}

// Form data type (matches API request body)
export interface ContactFormData {
  name: string;
  email: string;
  subject?: ContactSubject | null;
  message: string;
}

// Booking / trip request form types
/** Tour start dates (lib/data/termine.ts), plus "flexible" */
export const REQUEST_DATES = TERMIN_STARTS;
export type RequestDate = TerminStart | 'flexible';

export const TRAVELER_OPTIONS = ['1', '2', '3', '4', '5', '6+'] as const;
export type Travelers = (typeof TRAVELER_OPTIONS)[number];

export const RIDING_LEVELS = ['beginner', 'intermediate-light', 'intermediate'] as const;
export type RidingLevel = (typeof RIDING_LEVELS)[number];

/** Food preferences only. Allergies are health data and are asked in person (AGB 9.2). */
export const DIET_OPTIONS = ['vegetarian', 'vegan', 'other'] as const;
export type Diet = (typeof DIET_OPTIONS)[number];

export interface BookingFormData {
  firstName: string;
  email: string;
  /** Requested tour start dates. Named `months` for the Sheets column it fills. */
  months: RequestDate[];
  travelers: Travelers | null;
  level: RidingLevel | null;
  diet?: Diet[];
  message?: string;
  mailingList: boolean;
  /** Honeypot — must be empty */
  referral_note?: string;
  source?: string;
}

// Supabase Database schema type
export interface Database {
  public: {
    Tables: {
      waitlist_signups: {
        Row: WaitlistSignup;
        Insert: WaitlistSignupInsert;
        Update: Partial<WaitlistSignupInsert>;
      };
      contact_submissions: {
        Row: ContactSubmission;
        Insert: ContactSubmissionInsert;
        Update: Partial<ContactSubmissionInsert>;
      };
    };
  };
}
