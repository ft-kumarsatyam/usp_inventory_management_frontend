export interface UserProfile {
  id: number;
  name: string;
  email: string;
  org_pwd: string | null;
  client_id: number;
  state_id: number | null;
  district_id: number | null;
  user_level: number;
  category_id: number | null;
  phone: string | null;
  remember_token: string | null;
  activated: string;
  created_by: number;
  venue_id: number | null;
  cluster_id: number | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ProfileApiResponse = {
  message: string;
  data: {
    user: UserProfile;
  };
};
