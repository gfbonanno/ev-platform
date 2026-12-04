export type { SiteConfig } from "./domain/site-config";
export { loadSiteConfig } from "./infrastructure/load-site-config";
export {
  buildPageMetadata,
  type PageMetadataInput,
} from "./ui/page-metadata";
export { buildRootMetadata } from "./ui/root-metadata";
export { NotFoundView } from "./ui/not-found-view";
export { SiteFooter } from "./ui/site-footer";
export { SiteHeader, type SiteHeaderProps } from "./ui/site-header";
