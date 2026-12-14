import tale from './festival.json' with { type: 'json' };
import story from './he-story.js';

// Match the exact localized lines so recorded narration never replaces dynamic
// feedback or player-written text. The build embeds the clips for offline play.
const clips = typeof __HEBREW_NARRATION__ === 'undefined' ? {} : __HEBREW_NARRATION__;
const lines = new Map([
  [story[tale.opening], clips.opening],
  [story[tale.introduction], clips.introduction],
  [story['Look at the snow on my ridge, then at the square. How can we bring daylight down here without electric lamps?'], clips.overlook],
  ...tale.ideas.map(([, reply, place]) => [story[reply], clips[place]]),
]);

export function hebrewRecording(who, line) {
  return /^Thor\b/i.test(who) ? lines.get(String(line).trim()) : undefined;
}
