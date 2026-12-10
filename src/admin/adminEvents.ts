/** Tiny event bridge so hidden triggers anywhere on the page can open the admin panel. */
export const ADMIN_EVENT = "margherita:open-admin";
export const openAdmin = () => window.dispatchEvent(new Event(ADMIN_EVENT));
