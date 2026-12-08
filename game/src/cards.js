// Cards: fouls counted per side and per player. A reckless tackle — a hard
// press at full sprint from behind — is a yellow. Second yellow = red. A red
// sends the player off; the formation panel shows 10 men.
export class Cards {
  constructor(game) {
    this.game = game;
    this.fouls = { home: 0, away: 0 };
  }
  // A tackle attempt. reckless = sprinting press from behind the carrier.
  tackle(defender, carrier, reckless) {
    const g = this.game;
    const side = defender.team;
    this.fouls[side]++;
    g.stats.fouls[side]++;
    if (!reckless) return 'clean';
    defender.yellows++;
    const card = defender.yellows >= 2 ? 'red' : 'yellow';
    if (card === 'red') {
      defender.sentOff = true;
      defender.mesh.visible = false;
      g.hud.setBanner(`RED CARD — ${defender.name} OFF`, '#ff2222');
    } else {
      g.hud.setBanner(`YELLOW CARD — ${defender.name}`, '#ffeb3b');
    }
    g.hud.renderScoreboard();
    return card;
  }
  count(team, kind) {
    const g = this.game;
    let n = 0;
    for (const p of team === 'home' ? g.homePlayers : g.awayPlayers) {
      if (kind === 'yellow' && p.yellows === 1) n++;
      if (kind === 'red' && p.sentOff) n++;
    }
    return n;
  }
  line() {
    return `Y ${this.count('home', 'yellow')}–${this.count('away', 'yellow')}  R ${this.count('home', 'red')}–${this.count('away', 'red')}`;
  }
}
