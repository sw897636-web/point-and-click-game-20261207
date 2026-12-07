// The Midnight Bakery — central game state (one object, every module reads it).
// Flags track the story chain; the NPC remembers them, so her lines change.

export const START_X = 850;
export const FLOOR_Y = 615;

export function freshState() {
  return {
    // Story flags: the chain is talk -> read the note -> feed Pip a
    // croissant -> Pip remembers the key is in the flour sack -> find key
    // -> unlock pantry -> take flour -> bake.
    talked: false,
    noteRead: false,
    hasKey: false,
    pantryOpen: false,
    hasFlour: false,
    baked: false,
    fedPip: false,
    toasted: false,
    won: false,
    // Id of the pending victory timer (cleared on restart), or null.
    winTimer: null,
    // Until when (Date.now ms) the oven flare burns after baking, or 0.
    ovenFlareUntil: 0,
    // Nibbles the mouse apprentice: where he stands, where he is walking to.
    nibbles: { x: START_X, targetX: START_X, walking: false, face: -1 },
    // What happens when Nibbles arrives at his target (a function, or null).
    pendingAction: null,
    // The inventory strip starts with two objects, as a point-and-click
    // game should: Grandma's note and a warm croissant.
    inventory: ['note', 'croissant'],
    // Currently selected inventory item id, or null.
    selectedItem: null,
    // Hovered / keyboard-focused / last-tapped hotspot id, or null.
    // The tapped one keeps its label visible: phones have no hover.
    hoverHotspot: null,
    focusHotspot: null,
    tappedHotspot: null,
    // Click feedback: { id, until } flashes a hotspot; { x, until } marks
    // the ground spot Nibbles is walking to. until is performance.now ms.
    flashHotspot: null,
    groundMarker: null,
    // Play stats for the win card.
    clicks: 0,
    // Set when the player clicks "Open the bakery", not on page load:
    // the title screen must not count toward the completion time.
    startedAt: null,
    // Title screen is up until the player opens the bakery.
    started: false,
  };
}

export const S = freshState();

export function resetState() {
  const fresh = freshState();
  for (const key of Object.keys(fresh)) S[key] = fresh[key];
}
