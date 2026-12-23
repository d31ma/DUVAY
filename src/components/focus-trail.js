import { WFocusTarget } from './focus-target.js';

export class WFocusTrail {
  constructor(origin) {
    this.origin = origin;
    this.ancestors = WFocusTrail._ancestorsOf(origin);
  }

  fallback(host) {
    const places = [this._replacement(), ...this.ancestors.flatMap(WFocusTrail._controlsIn)];
    return places.filter((place) => place && !host.contains(place)).map(WFocusTarget.of).find(Boolean) || null;
  }

  _replacement() {
    return this.origin?.id ? document.getElementById(this.origin.id) : null;
  }

  static _ancestorsOf(origin) {
    const ancestors = [];
    for (let node = origin?.parentElement; node; node = node.parentElement) ancestors.push(node);
    return ancestors;
  }

  static _controlsIn(ancestor) {
    return Array.from(ancestor.querySelectorAll(WFocusTarget.TABBABLE));
  }
}
