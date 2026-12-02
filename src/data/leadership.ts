import bcrecLogo from "../assets/bcrec-mark.png";
import gfgLogo from "../assets/gfglogo.svg";
import gssocLogo from "../assets/gssoc-logo.png";
import isaLogo from "../assets/isa-mark.svg";
import ssocLogo from "../assets/ssoc-logo.png";

export type LeadershipBrandIcon = "github" | "ieee";

export type LeadershipSubItem = {
  organization: string;
  role: string;
  logo?: string;
  logoBackground?: "light";
  icon?: LeadershipBrandIcon;
  description?: string;
  period?: string;
  programmeLink?: string;
  recognitionLink?: string;
  link?: string;
};

export type LeadershipItem = {
  id: string;
  organization: string;
  role?: string;
  category: string;
  layout?: "featured" | "mentor" | "membership" | "wide";
  accent?: string;
  period?: string;
  description: string;
  logo?: string;
  icon?: LeadershipBrandIcon;
  subItems?: LeadershipSubItem[];
  highlights?: string[];
  tags?: string[];
  links?: {
    label: string;
    url: string;
  }[];
};

export const leadershipItems: LeadershipItem[] = [
  {
    id: "publicity-cell-bcrec",
    organization: "Publicity Cell – Electrical Engineering Department, BCREC",
    role: "Team Lead",
    category: "Campus Leadership",
    layout: "featured",
    accent: "#22d3ee",
    logo: bcrecLogo,
    description:
      "Contributed to departmental communication, event publicity and promotional activities.",
  },
  {
    id: "geeksforgeeks",
    organization: "GeeksforGeeks",
    role: "Campus Mantri",
    category: "Campus Programme",
    layout: "mentor",
    accent: "#8b5cf6",
    period: "2026",
    logo: gfgLogo,
    description:
      "Participation in the GeeksforGeeks campus programme as a Campus Mantri, supporting campus-level programme activities and community engagement.",
  },
  {
    id: "student-chapters-memberships",
    organization: "Student Chapters & Professional Memberships",
    category: "Student Chapter / Leadership",
    layout: "membership",
    accent: "#06b6d4",
    description:
      "Student chapter involvement and professional membership in the engineering community at BCREC.",
    subItems: [
      {
        organization: "ISA Student Chapter – BCREC",
        role: "Treasurer & Volunteer",
        logo: isaLogo,
        logoBackground: "light",
        description:
          "Student chapter involvement at Dr. B.C. Roy Engineering College (BCREC), including volunteer activities, organizational responsibilities, and technical community participation.",
      },
      {
        organization: "IEEE Student Chapter – BCREC",
        role: "Student Member",
        icon: "ieee",
        description: "Regular student membership in the IEEE engineering community.",
      },
    ],
  },
  {
    id: "open-source-contributions",
    organization: "Open Source Contributions",
    role: "Open Source Contributor",
    category: "Open Source",
    layout: "wide",
    accent: "#a855f7",
    icon: "github",
    description:
      "Participation in open-source development and developer communities through GitHub and community contribution programmes.",
    subItems: [
      {
        organization: "GirlScript Summer of Code (GSSoC)",
        role: "Contributor",
        logo: gssocLogo,
      },
      {
        organization: "Hacktoberfest 2025–26",
        role: "Completionist",
        recognitionLink:
          "/hacktoberfest-2026-completionist-certificate-2026_page-0001.jpg",
      },
      {
        organization: "SSoC",
        role: "Contributor",
        logo: ssocLogo,
        logoBackground: "light",
      },
    ],
  },
];
