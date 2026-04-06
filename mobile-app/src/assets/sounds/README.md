# Audio Assets

This directory contains sound effects used throughout the Attend app.

## Required Audio Files

### 1. knock.mp3
- **Purpose**: Mario block knock/hit sound when student within 1m range
- **Trigger**: Played when attendance is successfully marked
- **Suggested Sound**: Classic Mario block hit/coin sound (short, 0.3-0.5s)
- **Recommendations**: 
  - Frequency: Bright, upbeat (major key)
  - Duration: 300-500ms
  - Format: MP3, 128 kbps, 22050Hz

### 2. coin_earn.mp3
- **Purpose**: Positive reward sound when coins are earned from attendance
- **Trigger**: Played when +1 coin awarded after attendance mark
- **Suggested Sound**: Mario coin collect sound (uplifting beep sequence)
- **Recommendations**:
  - Frequency: High-pitched, ascending tone
  - Duration: 200-400ms
  - Format: MP3, 128 kbps, 22050Hz

### 3. coin_redeem.mp3
- **Purpose**: Confirmation sound when coins are redeemed at coin shop
- **Trigger**: Played during coin redemption transaction
- **Suggested Sound**: Satisfying "purchase complete" chime
- **Recommendations**:
  - Frequency: Pleasant, musical (no harsh sounds)
  - Duration: 400-600ms
  - Format: MP3, 128 kbps, 22050Hz

## Adding Audio Files

1. **Use royalty-free sources** (e.g., Freesound.org, Zapsplat, Nintendo's own open assets)
2. **Convert to MP3**: Use Audacity (free) or online converter
3. **Verify format**: 
   - Codec: MP3
   - Bitrate: 128 kbps (for smaller file size)
   - Sample Rate: 22050Hz or 44100Hz
4. **Place files**: Drop the .mp3 files directly into this directory
5. **Test**: Run app and verify sounds play during actions

## Fallback Behavior

If audio files are missing:
- The app will **not crash** — AudioManager has error handling
- Sounds will silently fail to play (no errors shown to user)
- All functionality continues normally

## Notes

- Audio files are loaded during app startup via `audioManager.initialize()`
- See [src/services/audioManager.ts](../services/audioManager.ts) for implementation
- Sounds are played asynchronously; no UI blocking occurs
- Volume is controlled by device volume settings (device in silent mode = no sound)

## Tools for Audio Creation

If you want to generate Mario-style sounds programmatically:

1. **Web Audio API Tools**: 
   - Beepbox.co (online retro sound generator)
   - Jsfxr.net (sfxr JavaScript port)

2. **Desktop Tools**:
   - Audacity (free, cross-platform)
   - FMOD Studio (professional)
   - Pure Data (synthesis)

3. **Already-Licensed Sources**:
   - Nintendo's own assets (if using under fair use/licensing)
   - OpenGameArt.org (OGRE community assets)
