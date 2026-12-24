import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export class ComponentSurface {
  static eventCalls = [
    /(?:\b_emit|\b_dispatch|\b_emitFiles|\bcommit|new CustomEvent|new Event)\(\s*'([\w:-]+)'/g,
    /\b_emit\(\s*\w+ \? '([\w:-]+)' : '[\w:-]+'/g,
    /\b_emit\(\s*\w+ \? '[\w:-]+' : '([\w:-]+)'/g,
  ];

  static slotCalls = [
    /<slot name="([\w-]+)"/g,
    /\[slot="([\w-]+)"\]/g,
    /\b(?:_hasSlot|_hasSlotted|_sideTemplate|_lineTemplate|_adornment|_slotMarkup)\(\s*'([\w-]+)'/g,
  ];

  static innerSlotCalls = [/\b_innerHtml\(\s*'([\w-]+)'/g];

  constructor(directory) {
    this.classes = new Map();
    this.tags = new Map();
    this.aliases = new Map();
    for (const file of readdirSync(directory).filter((name) => name.endsWith('.js'))) {
      this.read(readFileSync(join(directory, file), 'utf8'));
    }
  }

  read(source) {
    const starts = [...source.matchAll(/^ *(?:export\s+|return\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?[^\n]*/gm)];
    starts.forEach((match, index) => this.addClass(match, source.slice(match.index, starts[index + 1]?.index)));
    this.readAliases(source);
    for (const match of source.matchAll(/customElements\.define\(\s*'([\w-]+)'\s*,\s*(\w+)/g)) {
      this.tags.set(match[1], match[2]);
    }
  }

  readAliases(source) {
    const mixins = /function\s+(\w+)\(Base\)\s*\{\s*return\s+class\s+(\w+)/g;
    const results = /^(?:export\s+)?const\s+(\w+)\s*=\s*(\w+)\(\w+\)/gm;
    const registered = /^const\s+(\w+)\s*=[^;]*?customElements\.get\('([\w-]+)'\)/gm;
    for (const pattern of [mixins, results, registered]) {
      for (const match of source.matchAll(pattern)) this.aliases.set(match[1], match[2]);
    }
  }

  addClass(match, body) {
    this.classes.set(match[1], {
      parent: /customElements\.get\('([\w-]+)'\)/.exec(match[0])?.[1] ?? match[2],
      events: ComponentSurface.names(body, ComponentSurface.eventCalls),
      slots: [
        ...ComponentSurface.names(body, ComponentSurface.slotCalls),
        ...ComponentSurface.names(body, ComponentSurface.innerSlotCalls).map((side) => `${side}-inner`),
      ],
    });
  }

  static names(body, patterns) {
    return patterns.flatMap((pattern) => [...body.matchAll(pattern)].map((match) => match[1]));
  }

  find(name) {
    const target = this.tags.get(name) ?? this.aliases.get(name) ?? name;
    return this.classes.get(target) ?? (target === name ? undefined : this.find(target));
  }

  of(tag, kind) {
    const found = new Set();
    let entry = this.find(tag);
    while (entry) {
      entry[kind].forEach((name) => found.add(name));
      entry = this.find(entry.parent);
    }
    return found;
  }
}
