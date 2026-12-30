const en = {
  home: "Home", profile: "Profile", hi: "Hi, {name}", noTrips: "No trips yet",
  noTripsHint: "Your group’s holidays will show up here.",
  headline: "Holidays with friends, in one place", signIn: "Continue with Discord",
  crew: "For our crew only", signInError: "Sign-in didn’t work. Check you’re in our Discord server and try again.",
  onDiscord: "on Discord", since: "Member since", theme: "Theme", language: "Language",
  light: "Light", dark: "Dark", system: "System", signOut: "Sign out", signOutError: "Couldn’t sign out. Try again.",
  del: "Delete account", delWarn: "This permanently deletes your account.", delYes: "Yes, delete it",
  keep: "Keep my account", delError: "Couldn’t delete. Sign out, sign in again, then retry.",
  map: "My world map", pick: "Choose a country", want: "Want to go", meh: "Indifferent", no: "Don’t want to go",
  clear: "Clear", regions: "Show regions", world: "Back to world", saveError: "Couldn’t save. Try again.",
  loadError: "No map data available here.",
  newTrip: "New trip", create: "Create trip", tripName: "Name", description: "Description", edit: "Edit trip", save: "Save",
  deleteTrip: "Delete trip", deleteTripWarn: "This permanently deletes the trip.",
  people: "People", creator: "Creator", organizer: "Organizer", contributor: "Contributor", viewer: "Viewer", role: "Role",
  person: "Choose a person", add: "Add", remove: "Remove", nobody: "Nobody else to add yet. Friends appear here after signing in once.",
};
const es: typeof en = {
  home: "Inicio", profile: "Perfil", hi: "Hola, {name}", noTrips: "Aún no hay viajes",
  noTripsHint: "Aquí aparecerán las vacaciones del grupo.",
  headline: "Vacaciones con amigos, en un solo sitio", signIn: "Continuar con Discord",
  crew: "Solo para nuestro grupo", signInError: "No se pudo iniciar sesión. Comprueba que estás en nuestro servidor de Discord.",
  onDiscord: "en Discord", since: "Miembro desde", theme: "Tema", language: "Idioma",
  light: "Claro", dark: "Oscuro", system: "Sistema", signOut: "Cerrar sesión", signOutError: "No se pudo cerrar sesión. Inténtalo de nuevo.",
  del: "Eliminar cuenta", delWarn: "Esto elimina tu cuenta para siempre.", delYes: "Sí, eliminarla",
  keep: "Conservar mi cuenta", delError: "No se pudo eliminar. Cierra sesión, vuelve a entrar y reinténtalo.",
  map: "Mi mapa del mundo", pick: "Elige un país", want: "Quiero ir", meh: "Indiferente", no: "No quiero ir",
  clear: "Quitar", regions: "Ver regiones", world: "Volver al mundo", saveError: "No se pudo guardar. Inténtalo de nuevo.",
  loadError: "No hay datos de mapa aquí.",
  newTrip: "Nuevo viaje", create: "Crear viaje", tripName: "Nombre", description: "Descripción", edit: "Editar viaje", save: "Guardar",
  deleteTrip: "Eliminar viaje", deleteTripWarn: "Esto elimina el viaje para siempre.",
  people: "Personas", creator: "Creador", organizer: "Organizador", contributor: "Colaborador", viewer: "Observador", role: "Rol",
  person: "Elige una persona", add: "Añadir", remove: "Quitar", nobody: "Aún no hay nadie más. Tus amigos aparecerán tras iniciar sesión una vez.",
};
export const dictionaries = { "en-US": en, "es-ES": es };
export type Locale = keyof typeof dictionaries;
export type Dictionary = typeof en;
