export type SupportEngagement = { scrolled: boolean; interacted: boolean; dismissed: boolean };

export function shouldShowSupportInvitation(state: SupportEngagement) {
  return state.scrolled && state.interacted && !state.dismissed;
}

export function isSupportInvitationPage(path: string) {
  return path === "/" || path === "/explore" || path === "/impact" || path === "/giveaways" || /^\/(wish|u)\/[^/]+$/.test(path) || /^\/giveaways\/(?!new$)[^/]+$/.test(path);
}