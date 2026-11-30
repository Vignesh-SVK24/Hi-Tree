# Talking Tree

Single-page three-scene scroll experience built with Vite, React, TypeScript, Tailwind CSS v4, Motion (`motion/react`), and Three.js (`@react-three/fiber` v9).

## Development, Preview & Build
```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Customizing Media, Stone & Animations

1. **Logo (`public/media/logo.jpg`)**:
   - Place the updated logo image in `public/media/` and update `MEDIA_PATHS.logo` in `src/config/media.ts`.
   - To replace the temporary logo reveal animation, edit `src/components/LogoReveal.tsx`.

2. **Background Tree Video (`public/media/tree.mp4`)**:
   - Place your `.mp4` video in `public/media/` and update `MEDIA_PATHS.video` in `src/config/media.ts`.
   - Portrait devices use Option B (`object-contain` full width with plants above and below) via `.video-stage-box` and `.video-stage-media` in `src/styles/index.css`; landscape/desktop uses `object-cover`.

3. **Audio**:
   - If sound is embedded inside the video, keep `AUDIO_MODE = 'video'` in `src/config/media.ts`.
   - If using a separate audio file, place it in `public/media/`, update `MEDIA_PATHS.audio`, and set `AUDIO_MODE = 'separate'`.

4. **3D Stone**:
   - Adjust rotation speed (`rotationSpeed`) and float amplitude (`floatAmplitude`) in `STONE_CONFIG` inside `src/config/media.ts`.
   - Procedural boulder shape, moss distribution, lighting, ferns, and pebbles live in `src/components/NaturalStoneScene.tsx`.

5. **Plant Depth Layers, Glass & Motion Tokens**:
   - Adjust static blur, opacity, scroll multiplier, and pointer parallax range in `PLANT_LAYER_CONFIG` inside `src/config/media.ts`.
   - Edit shared colors, spacing, `.liquid-glass` / `.liquid-glass-strong`, and sway/nature animation tokens in `src/styles/index.css`.
