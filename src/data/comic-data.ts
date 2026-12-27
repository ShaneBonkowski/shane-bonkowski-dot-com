// REMINDER: /data/*.ts files need to have a corresponding implementation in `generate-rss.ts` so that the rss feed works as intended
import { ComicDataProps } from "@/src/types/content-props";

export const comicData: Record<string, ComicDataProps[]> = {
  // ADD NEW COMICS AT THE TOP! TRY TO KEEP THEM IN DESCENDING ORDER BY
  // DATE! THAT WAY THERE IS NOT A FLICKER WHEN IT SORTS!
  southward_falls: [
    {
      imageUrl: "/webps/comics/SF-comic-26.webp",
      imageAlt:
        '"Go on now, git," the man tells his horse outside the zoo. He holds a paintbrush, black stripes drip off the horse into a puddle, and a monkey watches from his cage.',
      captionOrTitle: "Southward Falls #26: That ain't no zebra!",
      dateISO: "2026/06/16",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 26,
    },
    {
      imageUrl: "/webps/comics/SF-comic-25.webp",
      imageAlt:
        "Eyes closed, the man tips his head back and sticks out his tongue. He drops a tiny horned fella toward his open mouth. An exclamation mark appears beside the falling fella.",
      captionOrTitle: "Southward Falls #25: Yum.",
      dateISO: "2026/06/12",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 25,
    },
    {
      imageUrl: "/webps/comics/SF-comic-24.webp",
      imageAlt:
        'The man bends down to listen to a tiny horned fella beside an on-off lever. "Pull this here lever to turn everything WEIRD." The last word sprawls across the panel in huge, crooked letters.',
      captionOrTitle: "Southward Falls #24: Flip the switch.",
      dateISO: "2026/05/09",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 24,
    },
    {
      imageUrl: "/webps/comics/SF-comic-23.webp",
      imageAlt:
        'A grinning horned fella stands behind a counter labeled "Arms Dealer." Among his wares are a tattooed arm, a mechanical claw, a hand with an eye in its palm, and a pair of legs.',
      captionOrTitle: "Southward Falls #23: It'll cost ya an arm and a leg.",
      dateISO: "2026/05/08",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 23,
    },
    {
      imageUrl: "/webps/comics/SF-comic-22.webp",
      imageAlt:
        "The man lounges with a remote, watching two horned fellas fight on TV. Even the tips of the TV antenna are tiny horned heads.",
      captionOrTitle: "Southward Falls #22: Surfin'.",
      dateISO: "2026/05/07",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 22,
    },
    {
      imageUrl: "/webps/comics/SF-comic-21.webp",
      imageAlt:
        "The man and a bearded fella sit facing each other in matching armchairs, gesturing and talking into podcast microphones.",
      captionOrTitle: "Southward Falls #21: The Southward Pod.",
      dateISO: "2026/02/10",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 21,
    },
    {
      imageUrl: "/webps/comics/SF-comic-20.webp",
      imageAlt:
        "The man looks back in alarm as three angry horned fellas chase him. They carry a trident, a sickle, and a pointed dagger.",
      captionOrTitle: "Southward Falls #20: Run!",
      dateISO: "2026/01/20",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 20,
    },
    {
      imageUrl: "/webps/comics/SF-comic-19.webp",
      imageAlt:
        'The man stands with his hands in his pockets beside a scribbly haystack. A sign reads "$5 Find Da Needle."',
      captionOrTitle: "Southward Falls #19: Needle inna haystack.",
      dateISO: "2026/01/10",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 19,
    },
    {
      imageUrl: "/webps/comics/SF-comic-18.webp",
      imageAlt:
        "Three reindeer pull a bearded fella in a Santa hat over snowy rooftops. A present drops from the sleigh toward a roof, well to the left of the chimney.",
      captionOrTitle: "Southward Falls #18: Ho ho ho.",
      dateISO: "2025/12/30",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 18,
    },
    {
      imageUrl: "/webps/comics/SF-comic-17.webp",
      imageAlt:
        "The man smiles as he steps across a wide chasm. His leg stretches so far that it loops around itself in midair before his boot reaches the other side.",
      captionOrTitle: "Southward Falls #17: Quite the stretch.",
      dateISO: "2025/12/30",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 17,
    },
    {
      imageUrl: "/webps/comics/SF-comic-16.webp",
      imageAlt:
        'Text reads "Many many moons ago..." Stars stream from the outstretched hand of a bearded fella dressed as a wizard toward a crescent moon with a face, set inside a sun with striped rays.',
      captionOrTitle: "Southward Falls #16: Many moons ago.",
      dateISO: "2025/12/30",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 16,
    },
    {
      imageUrl: "/webps/comics/SF-comic-15.webp",
      imageAlt:
        'Text reads "Choose your fighter." Horned fellas flex below a label that reads "Demons," fellas in protective suits wield some sort of radioactive weapon and a pistol below a label that reads "Humans," and bearded fellas meditate and create force fields below a label that reads "Underworld." A shot bounces off a force field and hits a flying horned fella.',
      captionOrTitle: "Southward Falls #15: Choose your fighter.",
      dateISO: "2025/12/30",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 15,
    },
    {
      imageUrl: "/webps/comics/SF-comic-14.webp",
      imageAlt:
        'Text reads "Sometime before the Fall..." "Wood ya look\'t that," says the man on horseback, his eyes spiraling. A book titled "The Sacred Texts" floats above a pedestal, surrounded by sparkles. Both the man and his horse have straw in their mouths.',
      captionOrTitle: "Southward Falls #14: One strange book.",
      dateISO: "2025/12/30",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 14,
    },
    {
      imageUrl: "/webps/comics/SF-comic-13.webp",
      imageAlt:
        'Text reads "Sometime before the Fall..." Two fellas in protective suits stand by containers marked radioactive. A Driller 9000 bores into the ground. A pickup truck already has the "Giant Hole" sign ready.',
      captionOrTitle: "Southward Falls #13: Journey to the center.",
      dateISO: "2025/11/14",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 13,
    },
    {
      imageUrl: "/webps/comics/SF-comic-12.webp",
      imageAlt:
        "Hat in hand, the man reaches up to scratch his exposed brain. On his brain, two tiny horned fellas stand beside a satellite dish sending out signals.",
      captionOrTitle: "Southward Falls #12: Got something on the mind.",
      dateISO: "2025/11/11",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 12,
    },
    {
      imageUrl: "/webps/comics/SF-comic-11.webp",
      imageAlt:
        "The man launches a pacifier toward a bearded fella who has both hands up. Three babies crawl around the bearded fella's feet.",
      captionOrTitle: "Southward Falls #11: Hands up, pal.",
      dateISO: "2025/11/11",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 11,
    },
    {
      imageUrl: "/webps/comics/SF-comic-10.webp",
      imageAlt:
        'Three bearded fellas meditate with their eyes closed and fingers curled into circles. The man copies their pose, peeks through one eye, and asks, "Like this?"',
      captionOrTitle: "Southward Falls #10: Are you feeling it now?",
      dateISO: "2025/11/11",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 10,
    },
    {
      imageUrl: "/webps/comics/SF-comic-9.webp",
      imageAlt:
        'Across a bubbling pool of lava, the tiny man faces a huge horned fella seated on a throne. He sternly tells the man, "Tell them we need our Sacred Texts back."',
      captionOrTitle: "Southward Falls #9: The Devil's lair.",
      dateISO: "2025/11/09",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 9,
    },
    {
      imageUrl: "/webps/comics/SF-comic-8.webp",
      imageAlt:
        'The man lies flat on his back with an X where each eye should be. His ghost leaves his body, still wearing his hat, and says, "Well shucks."',
      captionOrTitle: "Southward Falls #8: Well shucks.",
      dateISO: "2025/11/09",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 8,
    },
    {
      imageUrl: "/webps/comics/SF-comic-7.webp",
      imageAlt:
        'The man flexes his scrawny arms in a mirror. His reflection sports bulging biceps and a six-pack and says, "Lookin\' good."',
      captionOrTitle: "Southward Falls #7: Lookin' good.",
      dateISO: "2025/11/09",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 7,
    },
    {
      imageUrl: "/webps/comics/SF-comic-6.webp",
      imageAlt:
        'A snake pokes out of the man\'s raised boot. "There\'s a snake in my—" A horned fella in a suit and sunglasses holds out a cease-and-desist order. "Going to have to stop you right there, pal."',
      captionOrTitle: "Southward Falls #6: Cease and desist.",
      dateISO: "2025/11/06",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 6,
    },
    {
      imageUrl: "/webps/comics/SF-comic-5.webp",
      imageAlt:
        'The man scratches his head beside a smoking machine labeled "De-inker 9000." Three grinning horned fellas on the other side have faded from black ink to pale gray.',
      captionOrTitle: "Southward Falls #5: The De-inker 9000.",
      dateISO: "2025/11/05",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 5,
    },
    {
      imageUrl: "/webps/comics/SF-comic-4.webp",
      imageAlt:
        'Dangling from the ceiling of a cavern, the man looks down at a horde of horned fellas, winged horned fellas, and a giant spider escaping from a swirling portal. "That can\'t be good..."',
      captionOrTitle: "Southward Falls #4: I've got a bad feeling about this.",
      dateISO: "2025/11/02",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 4,
    },
    {
      imageUrl: "/webps/comics/SF-comic-3.webp",
      imageAlt:
        '"Ow! Where am I?" The man lands beneath the Earth\'s surface. A bearded fella on a throne points to an abyss labeled "Another Giant Hole" and says, "You\'ve awoken a great evil that threatens our society. If we fall... So. Do. You. ...Go fix this NOW!"',
      captionOrTitle: "Southward Falls #3: A Hollow Earth?",
      dateISO: "2025/10/27",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 3,
    },
    {
      imageUrl: "/webps/comics/SF-comic-2.webp",
      imageAlt:
        '"Who pushed me?" the falling man asks. He reaches for a book floating out of his grasp. Its pages read "The Sacred Texts" and "Do Not Open."',
      captionOrTitle: "Southward Falls #2: Into the abyss.",
      dateISO: "2025/10/25",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 2,
    },
    {
      imageUrl: "/webps/comics/SF-comic-1.webp",
      imageAlt:
        'Whistling, a man in a black hat and boots strides straight toward a pit marked "Giant Hole." Above him, text reads "Southward Falls." The letters in "Falls" tumble down like steps.',
      captionOrTitle: "Southward Falls #1: Look out. Hole!",
      dateISO: "2025/10/23",
      contentImageWidth: 1280,
      contentImageHeight: 1080,
      comicNum: 1,
    },
  ],
};
