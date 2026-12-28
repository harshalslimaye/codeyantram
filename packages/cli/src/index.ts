import { render } from 'ink';
import { createElement } from 'react';

import { App } from './tui/app.js';

const app = render(createElement(App), { alternateScreen: true });

await app.waitUntilExit();
