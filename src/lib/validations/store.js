import { z } from 'zod';

// Schéma pour les horaires d'un jour
const DayScheduleSchema = z.object({
  open: z.string().nullable().optional(), // Format "08:00"
  close: z.string().nullable().optional(), // Format "20:00"
  closed: z.boolean().default(false),
});

// Schéma pour les horaires de la semaine
const OpeningHoursSchema = z.object({
  monday: DayScheduleSchema.optional(),
  tuesday: DayScheduleSchema.optional(),
  wednesday: DayScheduleSchema.optional(),
  thursday: DayScheduleSchema.optional(),
  friday: DayScheduleSchema.optional(),
  saturday: DayScheduleSchema.optional(),
  sunday: DayScheduleSchema.optional(),
});

// Schéma pour un jour de fermeture exceptionnelle
const ClosingDaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)'),
  reason: z.string().optional(),
  closed: z.boolean().default(true),
  open: z.string().optional(), // Si ouvert avec horaires spéciaux
  close: z.string().optional(),
});

// Schéma pour les réseaux sociaux
const SocialMediaSchema = z.object({
  facebook: z.string().url().optional().or(z.literal('')),
  instagram: z.string().url().optional().or(z.literal('')),
  tiktok: z.string().url().optional().or(z.literal('')),
  youtube: z.string().url().optional().or(z.literal('')),
  linkedin: z.string().url().optional().or(z.literal('')),
  twitter: z.string().url().optional().or(z.literal('')),
  whatsapp: z.string().optional().or(z.literal('')), // Numéro WhatsApp business
}).optional();

// Schéma principal du Store
export const StoreConfigSchema = z.object({
  // Identité
  name: z.string().min(2, 'Le nom de la boutique est requis (minimum 2 caractères)'),
  description: z.string().optional(),
  activity: z.string().optional(),
  
  // Branding
  logoUrl: z.string().optional().or(z.literal('')),
  
  // Contact
  phone: z.string().optional(),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Maroc'),
  
  // Réseaux sociaux
  socialMedia: SocialMediaSchema.optional(),
  
  // Présence physique
  hasPhysicalStore: z.boolean().default(true),
  
  // Horaires d'ouverture
  openingHours: OpeningHoursSchema.optional(),
  
  // Jours de fermeture
  closingDays: z.array(ClosingDaySchema).optional(),
  
  // Commercial
  currency: z.string().default('MAD'),
});
