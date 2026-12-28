// What's new page: reading it clears the dot in the app.
import { trackVisit } from "./analytics.ts";
import { markUpdatesSeen } from "./whats-new.ts";

trackVisit();
markUpdatesSeen();
