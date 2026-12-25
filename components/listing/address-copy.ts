// Messages about the meeting address shared by the address field
// (./address-field.tsx) and the listing actions (./location.ts), so a server
// refusal and the field's own check say the same thing. English source
// strings (msg), translated where shown. docs/copy-en.md 37.1.
import { msg } from "@/i18n/msg";

export const ADDRESS_REQUIRED = msg("Please add a meeting address.");
export const ADDRESS_NO_MATCH = msg("We couldn't find that address. Check the spelling, or try a nearby street or place.");
export const ADDRESS_UNAVAILABLE = msg("Address search isn't working right now. Please try again in a moment.");
export const ADDRESS_RATE = msg("That's a lot of lookups. Please wait a minute and try again.");

// The field's own status and location lines.
export const LOOKING_UP = msg("Looking up the address…");
export const LOCATING = msg("Finding your location…");
export const LOCATION_ROUGH = msg("Your location is rough here, so the map shows the area around you. Move it to the exact spot.");
export const LOCATION_DENIED = msg("Location is off for this site. Type the address instead, or turn location on (see below).");
export const LOCATION_UNAVAILABLE = msg("Your device couldn't find your location. Type the address instead.");
export const LOCATION_TIMEOUT = msg("Finding your location took too long. Try again, or type the address.");

// The map picker's spot (docs/copy-en.md 37.1).
export const SPOT_NEEDED = msg("Choose the meeting place on the map, then tap Use this spot.");
export const SPOT_MOVED = msg("You moved the map. Tap Use this spot to use the new spot.");
export const SPOT_NO_ADDRESS = msg("We couldn't find an address for this spot. Type one in the box below.");
export const SPOT_ZOOM_IN = msg("Zoom in closer until you can see the streets, then tap Use this spot.");
export const SPOT_CHECK_WORDS = msg("Make sure this address matches the pin.");
export const MAP_FAILED = msg("The map could not load. Search for the address, then tap Use this spot.");
export const SPOT_ADD_NUMBER = msg("Add the house number or door if it helps.");
// Editing, the spot moved while "wider area" is still ticked (docs/copy-en.md 37.1, M1): never unticked for them.
export const WIDE_STILL_ON = msg("The wider area (about 5 km) is still on. Untick it if you want a smaller one.");

/**
 * Who sees what of the meeting place (owner decisions 2026-12-20, supabase/31): members the pin, visitors who
 * aren't signed in the shaded area. Under the address step's map, which shows the pin (the overview's preview has
 * its own caption, ./area-preview.tsx).
 */
export const WHO_SEES_WHAT = msg("Signed-in members see the exact spot (the pin). Visitors who aren't signed in see only the shaded area.");
