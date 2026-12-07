// The Midnight Bakery — central game state (one object, every module reads it).
// Flags track the story chain; the NPC remembers them, so her lines change.

export const START_X = 850;
export const FLOOR_Y = 615;

export function freshState() {
  return {
    // Story flags: the chain is talk -> find key -> unlock pantry -> take flour -> bake.
    talked: false,
    hasKey: false,
    pantryOpen: false,
    hasFlour: false,
    baked: false,
    fedPip: false,
    toasted: false,
    won: false,
    // Nibbles the mouse apprentice: where he stands, where he is walking to.
    nibbles: { x: START_X, targetX: START_X, walking: false, face: -1 },
    // What happens when Nibbles arrives at his target (a function, or null).
    pendingAction: null,
    // The inventory strip starts with two objects, as a point-and-click
    // game should: Grandma's note and a warm croissant.
    inventory: ['note', 'croissant'],
    // Currently selected inventory item id, or null.
    selectedItem: null,
    // Hovered / keyboard-focused hotspot id, or null.
    hoverHotspot: null,
    focusHotspot: null,
    // Play stats for the win card.
    clicks: 0,
    startedAt: Date.now(),
    // Title screen is up until the player opens the bakery.
    started: false,
  };
}

export const S = freshState();

export function resetState() {
  const fresh = freshState();
  for (const key of Object.keys(fresh)) S[key] = fresh[key];
}
