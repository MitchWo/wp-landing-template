export interface LandingConfig {
  /** Project name — used for CSS filenames, WP media slug, and JS scope class */
  name: string;
  /** WordPress page ID */
  pageId: number;
  /** Gravity Forms ID (0 = no form) */
  formId: number;
  /** Gravity Forms field_values param */
  formFieldValues: string;
  /** Base URL for absolute asset URLs */
  baseUrl: string;
}
