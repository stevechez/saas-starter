import { z } from 'zod';

export const createOrganizationSchema = z.object({
	name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;

export const renameOrganizationSchema = z.object({
	name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
});

export type RenameOrganizationInput = z.infer<typeof renameOrganizationSchema>;

export const inviteMemberSchema = z.object({
	email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
	role: z.enum(['admin', 'member']),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
