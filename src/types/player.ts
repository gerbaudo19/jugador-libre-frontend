export type PreferredFoot = 'Derecha' | 'Izquierda' | 'Ambidiestro';
export type PlayerGender = 'masculino' | 'femenino';

export interface PlayerExperience {
  id: string;
  player_id: string;
  club_name: string;
  division_category: string;
  start_year: number;
  end_year?: number | null;
  is_current: boolean;
  achievements_notes?: string | null;
  created_at?: string;
}

export interface VideoLink {
  id: string;
  player_id: string;
  title: string;
  provider: 'youtube' | 'vimeo' | 'google_drive';
  clean_url: string;
  video_id: string;
  is_featured: boolean;
  created_at?: string;
}

export interface PlayerProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  gender?: PlayerGender;
  primary_position: string;
  secondary_position?: string | null;
  preferred_foot?: PreferredFoot | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  nationality: string;
  current_city: string;
  current_state?: string | null;
  current_country: string;
  current_address?: string | null;
  has_eu_passport: boolean;
  can_relocate: boolean;
  phone_whatsapp?: string | null;
  avatar_url?: string | null;
  bio_summary?: string | null;
  staff_department?: string | null;
  licenses_credentials?: string | null;
  tools_software?: string | null;
  linkedin_url?: string | null;
  website_url?: string | null;
  portfolio_url?: string | null;
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  portfolioUrl?: string | null;
  instagram_url?: string | null;
  tiktok_url?: string | null;
  youtube_url?: string | null;
  x_url?: string | null;
  stats_profile_url?: string | null;
  instagramUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  xUrl?: string | null;
  statsProfileUrl?: string | null;
  is_active_search: boolean;
  consent_directory_visibility?: boolean;
  consent_club_notifications?: boolean;
  consent_image_rights?: boolean;
  consent_direct_whatsapp?: boolean;
  guardian_name?: string | null;
  guardian_dni?: string | null;
  guardian_relationship?: string | null;
  consent_updated_at?: string;
  is_featured?: boolean;
  featured_until?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CompletePlayerProfile extends PlayerProfile {
  age: number;
  experiences: PlayerExperience[];
  videos: VideoLink[];
  featured_video?: VideoLink | null;
  can_view_contact?: boolean;
}

export interface PlayerDirectoryFilters {
  q?: string;
  gender?: PlayerGender;
  primaryPosition?: string;
  preferredFoot?: PreferredFoot;
  staffDepartment?: string;
  isStaff?: boolean;
  minAge?: number;
  maxAge?: number;
  minHeight?: number;
  maxHeight?: number;
  minWeight?: number;
  maxWeight?: number;
  nationality?: string;
  country?: string;
  state?: string;
  city?: string;
  hasEuPassport?: boolean;
  canRelocate?: boolean;
  hasVideo?: boolean;
  sortBy?: 'recent' | 'age_asc' | 'age_desc' | 'height_desc';
  limit?: number;
  offset?: number;
}

export interface DirectoryPlayerItem {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  age: number;
  gender?: PlayerGender;
  primary_position: string;
  secondary_position?: string | null;
  preferred_foot?: PreferredFoot | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  nationality: string;
  current_city: string;
  current_state?: string | null;
  current_country: string;
  current_address?: string | null;
  has_eu_passport: boolean;
  can_relocate: boolean;
  phone_whatsapp?: string | null;
  can_view_contact: boolean;
  bio_summary?: string | null;
  staff_department?: string | null;
  licenses_credentials?: string | null;
  tools_software?: string | null;
  linkedin_url?: string | null;
  website_url?: string | null;
  portfolio_url?: string | null;
  instagram_url?: string | null;
  tiktok_url?: string | null;
  youtube_url?: string | null;
  x_url?: string | null;
  stats_profile_url?: string | null;
  avatar_url?: string | null;
  featured_video?: VideoLink | null;
  experiences_count: number;
  is_featured?: boolean;
  featured_until?: string | null;
}
