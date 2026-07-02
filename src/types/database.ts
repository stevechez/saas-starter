/**
 * Hand-maintained mirror of the Supabase schema.
 *
 * Keep in sync with supabase/migrations/*.sql. When the Supabase CLI is
 * available, this file can be regenerated with:
 *   pnpm dlx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */
export type Json =
	| string
	| number
	| boolean
	| null
	| { [key: string]: Json | undefined }
	| Json[];

export type OrganizationRole = 'owner' | 'admin' | 'member';

export type SubscriptionStatus =
	| 'on_trial'
	| 'active'
	| 'paused'
	| 'past_due'
	| 'unpaid'
	| 'cancelled'
	| 'expired';

export type Database = {
	public: {
		Tables: {
			app_projects: {
				Row: {
					id: string;
					organization_id: string;
					// Nullable at the DB level (pre-existing column, left as-is rather
					// than tightened) even though our app always sets both on insert.
					user_id: string | null;
					name: string;
					description: string | null;
					created_at: string | null;
					updated_at: string;
				};
				Insert: {
					id?: string;
					organization_id: string;
					user_id: string;
					name: string;
					description?: string | null;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					organization_id?: string;
					user_id?: string;
					name?: string;
					description?: string | null;
					created_at?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
			app_organizations: {
				Row: {
					id: string;
					name: string;
					owner_id: string;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					name: string;
					owner_id: string;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					name?: string;
					owner_id?: string;
					created_at?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
			app_organization_members: {
				Row: {
					id: string;
					organization_id: string;
					user_id: string;
					role: OrganizationRole;
					created_at: string;
				};
				Insert: {
					id?: string;
					organization_id: string;
					user_id: string;
					role?: OrganizationRole;
					created_at?: string;
				};
				Update: {
					id?: string;
					organization_id?: string;
					user_id?: string;
					role?: OrganizationRole;
					created_at?: string;
				};
				Relationships: [];
			};
			app_subscriptions: {
				Row: {
					id: string;
					organization_id: string;
					lemon_squeezy_customer_id: string | null;
					lemon_squeezy_subscription_id: string | null;
					lemon_squeezy_order_id: string | null;
					variant_id: string | null;
					product_name: string | null;
					variant_name: string | null;
					status: SubscriptionStatus;
					renews_at: string | null;
					ends_at: string | null;
					trial_ends_at: string | null;
					customer_portal_url: string | null;
					update_payment_method_url: string | null;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					organization_id: string;
					lemon_squeezy_customer_id?: string | null;
					lemon_squeezy_subscription_id?: string | null;
					lemon_squeezy_order_id?: string | null;
					variant_id?: string | null;
					product_name?: string | null;
					variant_name?: string | null;
					status: SubscriptionStatus;
					renews_at?: string | null;
					ends_at?: string | null;
					trial_ends_at?: string | null;
					customer_portal_url?: string | null;
					update_payment_method_url?: string | null;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					organization_id?: string;
					lemon_squeezy_customer_id?: string | null;
					lemon_squeezy_subscription_id?: string | null;
					lemon_squeezy_order_id?: string | null;
					variant_id?: string | null;
					product_name?: string | null;
					variant_name?: string | null;
					status?: SubscriptionStatus;
					renews_at?: string | null;
					ends_at?: string | null;
					trial_ends_at?: string | null;
					customer_portal_url?: string | null;
					update_payment_method_url?: string | null;
					created_at?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
		};
		Views: Record<string, never>;
		Functions: {
			get_user_id_by_email: {
				Args: { lookup_email: string };
				Returns: string | null;
			};
			is_organization_member: {
				Args: { target_organization_id: string };
				Returns: boolean;
			};
			is_organization_admin: {
				Args: { target_organization_id: string };
				Returns: boolean;
			};
		};
		Enums: Record<string, never>;
		CompositeTypes: Record<string, never>;
	};
};

export type Tables<T extends keyof Database['public']['Tables']> =
	Database['public']['Tables'][T]['Row'];

export type TablesInsert<T extends keyof Database['public']['Tables']> =
	Database['public']['Tables'][T]['Insert'];

export type TablesUpdate<T extends keyof Database['public']['Tables']> =
	Database['public']['Tables'][T]['Update'];
