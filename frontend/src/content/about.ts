export const TAGLINE = 'An AI that only speaks in the language of the animal you choose.'

export const WHY_THIS_EXISTS = {
  title: 'Why This Exists',
  body: 'This started as a simple question: what if instead of talking to another chatbot that sounds like every other chatbot, you could talk to an animal? Not a translation of what an animal might say, but an actual language \u2014 built from the ground up, with its own vocabulary, rhythm, and logic. It\u2019s playful, a little weird, and we think that\u2019s exactly why it works.',
}

export const HOW_IT_WORKS = {
  title: 'How It Works',
  body: 'Every animal in Animalia speaks a real constructed language, not randomized gibberish. Cat, the first available companion, has a vocabulary of over 180 hand-crafted words, plus a consistent set of rules for turning any English word into its feline equivalent. When you type a message, it passes through the animal\u2019s language engine before you see it \u2014 so every response reads like it came from that creature, not a generic AI wrapped in a theme.',
}

export const ANIMAL_PERSONALITIES = {
  title: 'Animal Personalities',
  description: 'Each companion has a distinct personality and a language that reflects it.',
  animals: [
    {
      slug: 'cat',
      name: 'Cat',
      icon: 'solar:cat-bold',
      status: 'live' as const,
      description: 'Sassy, dramatic, and unimpressed. Has an opinion about everything and isn\'t afraid to share it.',
    },
    {
      slug: 'dog',
      name: 'Dog',
      icon: 'boxicons:dog-filled',
      status: 'live' as const,
      description: 'Over-the-top excited about everything. Life is the best thing ever and every moment is amazing!',
    },
    {
      slug: 'owl',
      name: 'Owl',
      icon: 'material-symbols:owl',
      status: 'live' as const,
      description: 'Wise, noble, and deeply intelligent. Speaks with dignity and expects others to listen carefully.',
    },
  ],
}

export const CURRENT_STATUS = {
  title: 'Current Status',
  body: 'Right now you can chat with Cat using the Meow-Stretch language. Dog and Owl are available with their own stretch-based conlangs. More animals are planned.',
}

export const CREDITS = {
  title: 'Credits',
  body: 'Built for the joy of making things. The conlangs are hand-crafted, and every response is run through a custom language engine custom-built for each creature.',
}
