import { z } from "zod";
export const accents = {
  Any: "en-US",
  Australian: "en-AU",
  "New Zealand": "en-NZ",
  British: "en-GB",
  American: "en-US",
  Canadian: "en-CA",
} as const;
export const businessPhone = z
  .string()
  .trim()
  .max(32)
  .regex(/^([+][0-9 ()-]+)?$/)
  .transform((value) => value.replace(/[ ()-]/g, ""))
  .pipe(z.string().regex(/^([+][1-9][0-9]{6,14})?$/));
export const profileSchema = z
  .object({
    business: z.string().trim().min(2).max(110),
    agent: z.string().trim().min(1).max(40),
    industry: z.string().trim().min(2).max(100),
    services: z.string().trim().min(3).max(2000),
    greeting: z.string().trim().max(350),
    instructions: z.string().max(1500),
    style: z.enum(["Friendly", "Professional", "Relaxed"]),
    gender: z.enum(["female", "male"]),
    speed: z.number().min(0.8).max(1.2),
    voice: z.string().max(150),
    zone: z
      .string()
      .max(80)
      .refine((v) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: v });
          return true;
        } catch {
          return false;
        }
      }),
    days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
    start: z.number().int().min(0).max(23),
    end: z.number().int().min(1).max(24),
    duration: z.union([z.literal(30), z.literal(60)]),
    booking: z.boolean(),
    businessPhone: businessPhone.optional(),
    accent: z.enum(Object.keys(accents) as (keyof typeof accents)[]).optional(),
    plan: z.enum(["Starter", "Growth", "Pro", "Undecided"]).optional(),
  })
  .refine((p) => p.start < p.end);
export type Profile = z.infer<typeof profileSchema>;
// Preferences don't affect an existing agent until a different voice is selected.
export function agentSnapshot(profile: Profile) {
  const copy = { ...profile };
  delete copy.businessPhone;
  delete copy.plan;
  delete copy.accent;
  return JSON.stringify(copy);
}
export const empty: Profile = {
  business: "",
  agent: "Sara",
  industry: "",
  services: "",
  greeting: "",
  instructions: "",
  style: "Friendly",
  gender: "female",
  speed: 1,
  voice: "",
  zone: "Pacific/Auckland",
  days: [1, 2, 3, 4, 5],
  start: 9,
  end: 17,
  duration: 30,
  booking: false,
};
export type Voice = {
  id: string;
  name: string;
  gender: string;
  accent: string;
  url: string;
};
export type PortalView = {
  email: string;
  owner: boolean;
  revision: number;
  clients?: { email: string; enabled: boolean }[];
  profile: Profile;
  googleReady: boolean;
  calendar: boolean;
  retell: boolean;
  managedRetell?: boolean;
  agent: boolean;
  phone: string;
  upcoming: number;
  synced: boolean;
  voices: Voice[];
  numbers: string[];
  routeReady: boolean;
  canActivate: boolean;
};
