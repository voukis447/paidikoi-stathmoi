export type City =
  | "nicosia"
  | "limassol"
  | "larnaca"
  | "paphos"
  | "paralimni"
  | "ayia_napa";

export type FoodSource = "cooked_on_site" | "catering";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "unpaid"
  | "none";

export type PlanInterval = "month" | "year";

export interface DailyMenu {
  breakfast: string;
  snack_morning: string;
  lunch: string;
  snack_afternoon: string;
  drinks: string;
}

export interface WeeklyDayMenu {
  day: "monday" | "tuesday" | "wednesday" | "thursday" | "friday";
  lunch: string;
  snack_afternoon: string;
}

export interface Centre {
  id: string;
  name: string;
  city: City;
  age_group_el: string;
  age_group_en: string;
  hours: string;
  price_monthly: number;
  free_spots: number;
  phone: string;
  email: string;
  food_source: FoodSource;
  daily_menu: DailyMenu;
  weekly_menu: WeeklyDayMenu[];
  subscription_status: SubscriptionStatus;
  owner_id?: string;
}

export type SortOption = "price_asc" | "spots_desc";

export interface CentreFilters {
  city: City | "all";
  ageQuery: string;
  onlyAvailable: boolean;
  sort: SortOption;
}
