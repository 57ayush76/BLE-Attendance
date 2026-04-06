# Mario Sprites

Place Mario sprite assets here for the MarioKnockBlock component.

## Required Assets

- `mario.png` — Main Mario sprite image
  - Recommended size: 120x120 pixels
  - Transparent PNG format
  - Can include multiple animation frames

## Current Status

The MarioKnockBlock component currently uses a placeholder emoji (🍄) while you add the actual sprite. Once you add `mario.png`, update the component to load it using:

```typescript
<Image
  source={require('../assets/sprites/mario.png')}
  style={{ width: 60, height: 60 }}
/>
```

## Other Optional Assets

- `block.png` — Custom question block sprite
- `sound_knock.mp3` — Knock sound effect
- `sound_victory.mp3` — Victory/success sound
