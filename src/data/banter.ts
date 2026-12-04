import { BanterTrigger, Unit, UnitClass, VoiceVariant } from '../types/game';

type BanterLineSet = Record<BanterTrigger, string[]>;

const CLASS_BANTER_LINES: Record<UnitClass, BanterLineSet> = {
  AILURUS: {
    PREBASE_DEPLOY: [
      'Engines hot—give me a ramming lane!',
      'Point me straight at their vanguard.',
      'Strider legs locked. Ready to charge.',
    ],
    CRITICAL_ATTACK: [
      'Direct kinetic impact!',
      'Right into the stone—stay down!',
      'That is how outriders break a line!',
    ],
    TAKING_DAMAGE: [
      'Armor held—mostly!',
      'Tch, grazed my flank plating!',
      'Still standing. My turn next.',
    ],
    SUPPORT_OR_TRAP: [
      'Ember charge set. Step carefully.',
      'Let them walk right onto the fuse.',
      'Sector claimed—advancing!',
      'Payload secured! Clear a lane home!',
    ],
  },
  LYNX: {
    PREBASE_DEPLOY: [
      'Holding the sanctuary line.',
      'Roots steady. I have this flank.',
      'Keep the Plinths behind me.',
    ],
    CRITICAL_ATTACK: [
      'Step back from the grove!',
      'Thrown clear of the sanctuary!',
      'Stone and petal answer together!',
    ],
    TAKING_DAMAGE: [
      'Frame shaken, resolve unbroken.',
      'Warden struts holding steady.',
      'Shield the Plinths—ignore the dent!',
    ],
    SUPPORT_OR_TRAP: [
      'Sunpetal ward raised.',
      'Come closer—feel the vine pull.',
      'Zone anchored—none pass here!',
      'Core locked to my chassis—covering!',
    ],
  },
  KESTREL: {
    PREBASE_DEPLOY: [
      'High angle locked. Keep sightlines clear.',
      'Calibrating prism sights for Sector sweep.',
      'Spotter perched and reading trajectories.',
    ],
    CRITICAL_ATTACK: [
      'Target tagged—armor bypassed!',
      'Clean prism refraction!',
      'Right through the seam!',
    ],
    TAKING_DAMAGE: [
      'Optics jarred—recalibrating!',
      'Light chassis! Need cover!',
      'Too close—shifting perch!',
    ],
    SUPPORT_OR_TRAP: [
      'Snare woven. Watch their footing.',
      'Easy now—welcome to the Kennel.',
      'Relay beacon captured—grid online.',
      'Got the crate! Extraction vector set!',
    ],
  },
  MOSSBACK: {
    PREBASE_DEPLOY: [
      'Rootwright stone anchors planted.',
      'Shell braced—let them try to breach.',
      'Moss and granite do not yield.',
    ],
    CRITICAL_ATTACK: [
      'Stone meets shell—clear the lane!',
      'Tectonic impact!',
      'Driven back into bedrock!',
    ],
    TAKING_DAMAGE: [
      'Only chipped the moss!',
      'Carapace absorbed the worst of it.',
      'Still rooted. Barely felt that.',
    ],
    SUPPORT_OR_TRAP: [
      'Bramble ward holding strong.',
      'Roots woven across the flagstones.',
      'Stone shield anchored!',
    ],
  },
  BADGER: {
    PREBASE_DEPLOY: [
      'Lantern coils charged—ready to sap!',
      'Give me an open conduit and a target.',
      'Sparks primed for ambush lanes.',
    ],
    CRITICAL_ATTACK: [
      'Arc flash right on target!',
      'Circuit overloaded!',
      'Marked for follow-up—light them up!',
    ],
    TAKING_DAMAGE: [
      'Watch the lantern glass!',
      'Brass plating dinged—coils intact.',
      'Hotter than expected—backing off!',
    ],
    SUPPORT_OR_TRAP: [
      'Sapper charge armed and ticking.',
      'Conduit siphon online!',
      'Step right into the fuse.',
    ],
  },
  OWL: {
    PREBASE_DEPLOY: [
      'Thermal currents mapped—gliding.',
      'Wings tuned to Basin updrafts.',
      'Watching every angle from above.',
    ],
    CRITICAL_ATTACK: [
      'Tempest gust away!',
      'Swept clean off the bridge!',
      'Prism chime struck true!',
    ],
    TAKING_DAMAGE: [
      'Feathers rattled—rebalancing!',
      'Updraft caught me—still flying.',
      'Optics misted—regaining altitude!',
    ],
    SUPPORT_OR_TRAP: [
      'Sunburst chime mending the frame.',
      'Gale ward placed gently.',
      'Feather snare threaded into stone.',
    ],
  },
  HOUND: {
    PREBASE_DEPLOY: [
      'Cinder vents primed!',
      'Scenting warm circuits.',
    ],
    CRITICAL_ATTACK: [
      'Rend the plating!',
      'Ash and sparks!',
    ],
    TAKING_DAMAGE: [
      'Ghhk—chassis cracked!',
      'Snarling vents hiss!',
      'Skidding back!',
    ],
    SUPPORT_OR_TRAP: [
      'Feral pack closing!',
    ],
  },
  TORTOISE: {
    PREBASE_DEPLOY: [
      'Siege anchors set.',
      'Stonehide advancing.',
    ],
    CRITICAL_ATTACK: [
      'Ground breaks beneath!',
      'Seismic crush!',
    ],
    TAKING_DAMAGE: [
      'Heavy plates groaning...',
      'Stonehide dents—not broken!',
      'Bracing impact!',
    ],
    SUPPORT_OR_TRAP: [
      'Bulwark holding.',
    ],
  },
  DRONE: {
    PREBASE_DEPLOY: [
      'Aerie lock acquired.',
      'Ascending to firing vector.',
    ],
    CRITICAL_ATTACK: [
      'Arc trajectory confirmed!',
      'Direct mortar hit!',
    ],
    TAKING_DAMAGE: [
      'Targeting prism jarred!',
      'Rotor stability dropping!',
      'Hull integrity slipping!',
    ],
    SUPPORT_OR_TRAP: [
      'Vector recalculated.',
    ],
  },
};

const VOICE_BANTER_OVERRIDES: Partial<Record<VoiceVariant, Partial<BanterLineSet>>> = {
  Kinetic: {
    PREBASE_DEPLOY: ['Thrusters humming—put me in front!', 'Ready to sprint and slam!'],
    CRITICAL_ATTACK: ['Full kinetic follow-through!', 'Knocked clean off balance!'],
    TAKING_DAMAGE: ['Just a spark—keep pushing!', 'Scraped paint, full speed!'],
  },
  Bulwark: {
    PREBASE_DEPLOY: ['Anchoring the perimeter here.', 'Iron frame planted firm.'],
    CRITICAL_ATTACK: ['Broken against the wall!', 'Nothing passes this bulwark!'],
    TAKING_DAMAGE: ['Plating took the brunt.', 'Firm as bedrock.'],
  },
  Spotter: {
    PREBASE_DEPLOY: ['Scanning approach lanes.', 'Sightlines mapped—ready.'],
    CRITICAL_ATTACK: ['Weakness exploited!', 'Calculated impact!'],
    TAKING_DAMAGE: ['Telemetry spike—backing off!', 'Sights knocked loose!'],
  },
};

const lastLineByUnit = new Map<string, string>();
let banterCounter = 0;

export function pickUnitBanterLine(unit: Unit, trigger: BanterTrigger): string {
  const voiceKey = unit.voiceLabel as VoiceVariant | undefined;
  const voicePool =
    voiceKey && voiceKey !== 'Standard'
      ? VOICE_BANTER_OVERRIDES[voiceKey]?.[trigger]
      : undefined;

  const pool =
    voicePool && voicePool.length > 0
      ? voicePool
      : CLASS_BANTER_LINES[unit.unitClass]?.[trigger] ?? ['Standing ready.'];

  const prev = lastLineByUnit.get(unit.id);
  const candidates = pool.length > 1 && prev ? pool.filter((line) => line !== prev) : pool;

  banterCounter += 1;
  const chosen = candidates[banterCounter % candidates.length];
  lastLineByUnit.set(unit.id, chosen);
  return chosen;
}

export function getBanterSpeakerName(unit: Unit): string {
  if (unit.faction === 'PLAYER') {
    const firstPilot = unit.pilotName.split(/[\s·(]/)[0];
    if (firstPilot && firstPilot !== 'Hearth-Bred' && firstPilot !== 'Reclaimed' && firstPilot !== 'Bonded') {
      return firstPilot;
    }
  }
  return unit.name.replace(/^(Wild|Prize)\s+/, '');
}
