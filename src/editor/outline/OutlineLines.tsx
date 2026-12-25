// CORE-07 stage 6: the lines of the one chosen point, from the outline. A line cannot be chosen (D271), so until now
// only a right-click on the picture reached its menu, and no key did (2.1.1). Here one select picks a line of the
// point, each named from it (lineNow.ts), and a button stands for each item of that same menu (`lineMenu`,
// canvas/menu.ts), run as the menu runs it (`runItem`): the words, the undo steps and what is said of each
// (canvas/words.ts) are the pointer's own. The buttons are told apart by their place, so one whose words change under
// focus ("Hide line" to "Show line") keeps it; the line picked is held by its id, so it stands through a Reverse,
// which turns "To" into "From".
import { Button, Select, SelectItem } from '@carbon/react';
import { useMemo, useState } from 'react';
import type { Project } from '../../adapters/io/format';
import type { Route } from '../../core/model/scene';
import { lineMenu, runItem } from '../canvas/menu';
import type { Announce } from '../kit/announce';
import { refused } from '../lists/stepPoint';
import type { Selection } from '../store/selection';
import type { Store } from '../store/store';
import { linesOf } from './lineNow';

interface OutlineLinesProps {
  readonly store: Store;
  readonly project: Project;
  readonly selection: Selection;
  readonly route: Route;
  readonly pointId: string;
  readonly announce: Announce;
}

/** The ids of the three buttons, in the menu's order: one way or two-way, reverse, hide or show. */
const BUTTONS = ['outline-line-direction', 'outline-line-reverse', 'outline-line-hide'];

/** The select and the three buttons; nothing for a point with no lines. */
export function OutlineLines({ store, project, selection, route, pointId, announce }: OutlineLinesProps) {
  const lines = useMemo(() => linesOf(route, pointId), [route, pointId]);
  const [picked, setPicked] = useState<string | null>(null);
  const line = lines.find((each) => each.id === picked) ?? lines[0];
  const menu = line === undefined ? null : lineMenu({ project, selection }, route.id, line.id);
  if (line === undefined || menu === null) return null;
  return (
    <div className="rp-outline-lines">
      <Select
        id="outline-line"
        labelText="Line"
        size="lg"
        value={line.id}
        onChange={(event) => {
          setPicked(event.target.value);
        }}
      >
        {lines.map((each) => (
          <SelectItem key={each.id} value={each.id} text={each.words} />
        ))}
      </Select>
      <div className="rp-outline-more">
        {menu.items.map((item, place) => (
          <Button
            // By place, never by its words, so a press that changes them keeps focus on the button.
            key={place}
            id={BUTTONS[place]}
            kind="secondary"
            disabled={item.reason !== null}
            onClick={() => {
              // 4.1.3: the menu's item says nothing when the store refuses it; the outline's buttons do.
              if (!runItem(store, item)) announce(refused('change the line'), 'polite', { essential: true });
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
