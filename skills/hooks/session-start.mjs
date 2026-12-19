import { instructions } from '../guidance.mjs';

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'SessionStart',
    additionalContext: instructions,
  },
}));
