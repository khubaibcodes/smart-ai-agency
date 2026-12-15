export type ReceptionistVoice = "female" | "male";

export type BusinessProfile = {
  url: string;
  name: string;
  description: string;
  services: string[];
  hours: string[];
  phone: string;
  location: string;
};

export type ReceptionistConfig = {
  profile: BusinessProfile;
  agentName: string;
  voice: ReceptionistVoice;
  systemPrompt: string;
};
