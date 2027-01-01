export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SIGHTHOUND_FAQS: FaqItem[] = [
  {
    id: 'different-feeding',
    question: 'Why do sighthounds need different feeding calculations than regular dogs?',
    answer:
      'Sighthounds carry significantly higher lean muscle mass, larger heart-to-body ratios, and far lower body fat (often 8–12%) compared to standard breeds. Because lean tissue burns more energy at rest, they have a higher basal metabolic rate per kilogram than chunky or heavily coated dogs—while paradoxically conserving energy efficiently indoors as "45-mph couch potatoes." Standard dog food bags frequently overfeed retired pets or underfeed active coursers, so pairing veterinary RER (70 × kg^0.75) with sighthound-specific activity factors yields far better precision.',
  },
  {
    id: 'rampur-mudhol-puppy',
    question: 'How much should a Rampur Hound or Mudhol Hound puppy eat per day?',
    answer:
      'A growing Rampur Hound or Mudhol Hound puppy typically needs 2.0× to 2.8× its Resting Energy Requirement (RER) between 2 and 6 months of age, stepping down gradually toward 1.6×–1.8× between 7 and 12 months. For example, a 12 kg Mudhol puppy at 5 months requires roughly 900–1,050 kcal/day—around 250–290 g of balanced 360 kcal/100 g growth kibble split across 3 meals. Always keep sighthound puppies lean and slow-growing rather than plump to safeguard their long leg bones and developing joints.',
  },
  {
    id: 'visible-ribs',
    question: 'Are visible ribs normal on a Greyhound, Whippet, or Saluki?',
    answer:
      'Yes. For fit adult Greyhounds, Whippets, Salukis, Azawakhs, Rampur Hounds, and Chippiparais, seeing the faint outline of the last 1–2 ribs (and sometimes up to 3 in racing-fit or desert breeds like the Azawakh and Sloughi), paired with a deep chest and dramatic tucked waist, is completely healthy. You should feel a thin layer of muscle and skin rather than sharp hip points or spine ridges. Feeding to "cover the ribs" typically makes a sighthound overweight and stresses joints.',
  },
  {
    id: 'prevent-bloat',
    question: 'How do you prevent bloat (GDV) in deep-chested sighthounds?',
    answer:
      'Gastric Dilatation-Volvulus (GDV) is a life-threatening emergency in deep-chested breeds such as Irish Wolfhounds, Scottish Deerhounds, Borzoi, Greyhounds, and Rampur/Mudhol Hounds. Reduce risk by splitting daily calories into 2 or more smaller meals, enforcing strict rest for 30–45 minutes before and after eating, using slow-feeder bowls for rapid gulpers, avoiding large volumes of ice-cold water immediately after sprinting, and monitoring for unproductive retching or a tight, swollen abdomen.',
  },
  {
    id: 'full-adult-weight',
    question: 'When do giant vs. medium sighthounds reach their full adult weight?',
    answer:
      'Smaller sighthounds like Italian Greyhounds and Whippets reach most of their adult height and weight by 12–13 months. Medium breeds such as Kanni, Chippiparai, Cirneco dell’Etna, and Pharaoh Hounds fill out between 14 and 16 months. Large hounds (English Greyhound, Rampur Hound, Mudhol Hound, Saluki, Afghan Hound) mature around 16–19 months. Giant sighthounds—Irish Wolfhounds, Scottish Deerhounds, Borzoi, and Bakharwals—continue widening their chests and building adult muscle mass until 22–24 months.',
  },
];
