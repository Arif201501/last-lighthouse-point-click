// The Last Lighthouse — mouse and keyboard: hover labels, cursor verbs,
// click routing (dialogue first, then inventory, then hotspots, then walking).
import { DIALOGUE_BOX, FIELD, ITEM_ORDER, STRIP_H, choiceRect, stripSlotRect } from './config.js';
import { ITEMS } from './config.js';
import { VERBS } from './story.js';
import { unlockAudio } from './audio.js';

export function createInput(canvas, world, dialogue) {
  const input = {
    hover: null, // hotspot under the cursor, or null
    hoverLabel: '',
    hoverChoice: -1,
    mouse: { x: 0, y: 0 },
  };

  function toLogical(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - r.left) * (FIELD.width / r.width),
      y: (event.clientY - r.top) * (FIELD.height / r.height),
    };
  }

  function labelFor(hotspot) {
    const sel = world.state.selected;
    if (!hotspot) return '';
    if (sel) {
      if (hotspot.id === 'marlowe' && sel === 'tide-chart') return 'Show the tide chart to Marlowe';
      if (hotspot.id === 'oil-store' && sel === 'brass-key') return 'Unlock the oil store';
      if (hotspot.id === 'great-lamp' && sel === 'oil-can') return 'Pour oil into the lamp';
      if (hotspot.id === 'great-lamp' && sel === 'spare-wick') return 'Fit the spare wick';
      if (hotspot.id === 'great-lamp' && sel === 'flint-striker') return 'Strike the flint — light the lamp';
      if (hotspot.id === 'pip' && sel === 'dried-fish') return 'Give the dried fish to Pip';
      return `Use ${ITEMS[sel].name} on ${hotspot.id.replace(/-/g, ' ')}`;
    }
    return VERBS[hotspot.id] ?? `Look at ${hotspot.id.replace(/-/g, ' ')}`;
  }

  function onMove(event) {
    const p = toLogical(event);
    input.mouse = p;
    const d = dialogue.current();
    input.hoverChoice = -1;
    if (d.active && d.choices) {
      for (let i = 0; i < d.choices.length; i += 1) {
        const r = choiceRect(i);
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          input.hoverChoice = i;
          break;
        }
      }
      input.hover = null;
      input.hoverLabel = input.hoverChoice >= 0 ? d.choices[input.hoverChoice].label : '';
      canvas.style.cursor = input.hoverChoice >= 0 ? 'pointer' : 'default';
      return;
    }
    if (d.active) {
      input.hover = null;
      input.hoverLabel = 'Continue';
      canvas.style.cursor = 'pointer';
      return;
    }
    const h = world.hotspotAt(world.state.scene, p.x, p.y);
    input.hover = h;
    input.hoverLabel = labelFor(h);
    canvas.style.cursor = h ? 'pointer' : 'default';
  }

  function onClick(event) {
    unlockAudio();
    const p = toLogical(event);
    const d = dialogue.current();
    // Dialogue open: a choice button, or advance the line.
    if (d.active) {
      if (d.choices) {
        for (let i = 0; i < d.choices.length; i += 1) {
          const r = choiceRect(i);
          if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
            dialogue.choose(d.choices[i].id);
            return;
          }
        }
        return; // clicks elsewhere while choosing do nothing
      }
      dialogue.advance();
      return;
    }
    // Inventory strip: toggle the clicked item, or clear the selection.
    if (p.y >= FIELD.height - STRIP_H) {
      for (let i = 0; i < ITEM_ORDER.length; i += 1) {
        const r = stripSlotRect(i);
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          const item = ITEM_ORDER[i];
          if (world.state.inventory.includes(item)) {
            world.state.selected = world.state.selected === item ? null : item;
          }
          return;
        }
      }
      world.state.selected = null;
      return;
    }
    // Hotspot: walk there, then act (with the selected item, if any).
    const h = world.hotspotAt(world.state.scene, p.x, p.y);
    if (h) {
      world.walkTo(h.id);
      return;
    }
    // Empty floor: just walk.
    if (p.y < DIALOGUE_BOX.y) world.walkToX(p.x);
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      if (world.state.selected) world.state.selected = null;
      else dialogue.close();
    } else if (event.key === ' ' || event.key === 'Enter') {
      unlockAudio();
      dialogue.advance();
      event.preventDefault();
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', () => {
    input.hover = null;
    input.hoverLabel = '';
    input.hoverChoice = -1;
  });
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return input;
}
