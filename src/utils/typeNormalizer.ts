import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faTint,
  faWind,
  faBolt,
  faHouse,
  faPaintRoller,
  faWrench,
  faFire,
  faTree,
  faShieldAlt,
  faCouch,
  faHammer,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";

/**
 * Maps a display/category-style type (e.g. "electrical", "Plumbing") to the
 * EXACT token the backend accepts and stores on issues (the vendor-occupation
 * token, e.g. "electrician", "plumber"). This is the single source of truth for
 * the value the FE must send the BE — both when filtering the marketplace and
 * when creating issues. Unknown values pass through lowercased.
 *
 * It is the inverse of `normalizeIssueType` (which converts BE tokens to nicer
 * display categories). The marketplace dropdown is driven directly off the
 * vendor_types API so its values are already exact tokens; this helper mainly
 * covers legacy deep-links and defensive normalization.
 */
const CATEGORY_TO_BACKEND: Record<string, string> = {
  electrical: "electrician",
  plumbing: "plumber",
  painting: "painter",
  cleaning: "cleaner",
};

export const toBackendType = (type?: string | null): string => {
  if (!type) return "";
  const t = type.toLowerCase().trim();
  return CATEGORY_TO_BACKEND[t] ?? t;
};

/**
 * TEMPORARY bridge until the backend canonicalizes issue types.
 *
 * Stored `issue.type` values live in two parallel vocabularies and the backend
 * `type` filter is an exact, case-sensitive match:
 *   - UPPERCASE categories from AI report extraction (e.g. "ELECTRICAL")
 *   - lowercase occupation tokens from manual creation (e.g. "electrician")
 *
 * To cover both without a global fetch, the marketplace queries each equivalent
 * token for the selected vendor type in parallel and merges the (disjoint)
 * results. This map lists those equivalent tokens per vendor_type, capped at 3
 * so the caller can use a fixed number of query hooks. Remove once the backend
 * normalizes types + filters case-insensitively.
 */
const TYPE_QUERY_TOKENS: Record<string, string[]> = {
  general: ["general", "GENERAL"],
  structural: ["STRUCTURE", "structural", "STRUCTURAL"],
  electrician: ["ELECTRICAL", "electrician", "electrical"],
  plumber: ["PLUMBING", "plumber", "plumbing"],
  painter: ["painter", "PAINTING", "painting"],
  cleaner: ["cleaner", "CLEANING", "cleaning"],
  hvac: ["HEATING", "COOLING", "hvac"],
  roofing: ["ROOFING", "roofing", "roofer"],
  insulation: ["INSULATION", "insulation"],
  drywall: ["DRYWALL", "drywall", "dry wall"],
  plaster: ["PLASTER", "plaster"],
  carpentry: ["CARPENTRY", "carpentry", "carpenter"],
  landscaping: ["LANDSCAPING", "landscaping", "landscaper"],
  other: ["OTHER", "other"],
};

export const MAX_TYPE_TOKENS = 3;

export const expandTypeTokens = (type?: string | null): string[] => {
  if (!type) return [];
  const key = type.toLowerCase().trim();
  const tokens = TYPE_QUERY_TOKENS[key] ?? [type];
  return tokens.slice(0, MAX_TYPE_TOKENS);
};

/**
 * Normalizes vendor occupation names to consistent issue type names
 * Example: "electrician" → "electrical", "plumber" → "plumbing"
 */
export const normalizeIssueType = (type: string): string => {
  if (!type) return type;
  
  const typeMap: Record<string, string> = {
    'electrician': 'electrical',
    'plumber': 'plumbing',
    'painter': 'painting',
    'cleaner': 'cleaning',
  };
  
  const normalized = typeMap[type.toLowerCase()];
  return normalized || type;
};

/**
 * Normalizes and capitalizes issue type for display
 * Example: "electrician" → "Electrical"
 */
export const normalizeAndCapitalize = (type?: string | null): string => {
  if (!type) return "General";
  const normalized = normalizeIssueType(type);
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

/**
 * Get icon for an issue type
 */
export const getIssueTypeIcon = (type?: string | null): IconDefinition => {
  if (!type) return faWrench;
  const normalizedType = normalizeIssueType(type).toLowerCase();
  
  const iconMap: Record<string, IconDefinition> = {
    plumbing: faTint,
    electrical: faBolt,
    hvac: faWind,
    roofing: faHouse,
    painting: faPaintRoller,
    structural: faBuilding,
    foundation: faBuilding,
    heating: faFire,
    cooling: faWind,
    landscaping: faTree,
    security: faShieldAlt,
    interior: faCouch,
    exterior: faHammer,
    appliance: faWrench,
  };
  
  return iconMap[normalizedType] || faWrench;
};
