export type { SiteConfig } from "./domain/site-config";
export { loadSiteConfig } from "./infrastructure/load-site-config";
export {
  NotFoundView,
  type NotFoundMessage,
  type NotFoundViewProps,
} from "./ui/not-found-view";
export {
  buildPageMetadata,
  type PageMetadataInput,
} from "./ui/page-metadata";
export { PageMain } from "./ui/page-main";
export {
  PagePushedIn,
  PagePushedOver,
  PUSH_BACK,
  PUSH_FORWARD,
} from "./ui/page-push";
export {
  PUSH_EDGE_WIDTH,
  PushBackEdge,
  type PushBackEdgeProps,
} from "./ui/push-back-edge";
export {
  buildRootMetadata,
  type RootMetadataInput,
} from "./ui/root-metadata";
export { SiteFooter, type SiteFooterProps } from "./ui/site-footer";
export { SiteHeader, type SiteHeaderProps } from "./ui/site-header";
export { MAIN_CONTENT_ID, SkipLink, type SkipLinkProps } from "./ui/skip-link";
