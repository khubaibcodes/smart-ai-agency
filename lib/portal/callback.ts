import { z } from "zod";
import { businessPhone } from "./profile";

const field = (limit: number) =>
  z.string().trim().min(1).max(limit).regex(/^[^<>\p{Cc}]+$/u);
export const callbackNote = z.strictObject({
  name: field(70),
  phone: businessPhone.refine(Boolean),
  issue: field(240),
  area: field(90),
  window: field(100),
});
