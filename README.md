<div align="center">

# Schedule Organizer

**Pick your courses and get every class schedule that fits without a conflict, best first.**

For students of the Islamic University of Madinah. Runs in the browser, with no account and no server.

[**Open the app**](https://abdullatif-kh.github.io/schedule-builder/)

<img src="docs/screenshots/03-results-dark.png" alt="Schedule Organizer results in dark mode, showing a weekly schedule with its summary" width="100%">

</div>

## What it does

- **Finds every schedule.** It checks every combination of sections for the courses you pick, theory and lab together, and keeps only the ones with no time conflict.
- **Ranks them your way.** Number your priorities: more credits, fewest days on campus, shortest breaks, finish early, start late, open sections first, or your preferred instructors. Ties go to the schedule with the best overall balance.
- **Respects your week.** Set the days you can attend, the credit range you want, times you are busy, and a lunch break during the university restaurant hours (10:30 AM to 2:00 PM).
- **Understands your courses.** Required courses go into every schedule, a graduation project counts its credits, closed sections can be shown or hidden, and your registered sections are marked.
- **Theory and lab from different sections**, for the courses that allow it. You pick which ones.
- **Keeps your favourites.** Star any schedule to keep it in your favourite schedules.
- **Shares easily.** Send a schedule as a link, save it as a high resolution image, or copy it as JSON.
- **Stays up to date.** With the extension installed, it can refresh which sections are open or closed every few minutes.
- **Arabic and English**, light and dark, on desktop and on phones.

## Options

<img src="docs/screenshots/02-options.png" alt="The options: courses, preferred instructors, days and credits, schedule options, lunch break, sort by, busy times and registered sections" width="100%">

## Light and dark

<img src="docs/screenshots/04-results-light.png" alt="Schedule Organizer results in light mode" width="100%">

## Sharing

The whole schedule is stored inside the link itself, so nothing is uploaded anywhere.

<img src="docs/screenshots/05-shared.png" alt="A schedule opened from a shared link" width="100%">

## Getting started

Open [the app](https://abdullatif-kh.github.io/schedule-builder/) and bring in your courses in one of two ways:

1. **The extension (easiest).** Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/obfpbdffelpmlegimgafplkjfjokmpog) and press "Get my courses". It reads your courses from the university site and brings you back to the app. It works on Chrome, Edge, Brave, Opera, Vivaldi and Arc.
2. **Without the extension.** Copy a script from the home page, run it in the Console of the university site, then upload the file it saves.

<img src="docs/screenshots/01-home.png" alt="The home page with the install button and an animated guide" width="100%">

## Privacy

All schedules are built on your device. There are no accounts, no server and no tracking. Details are in the [privacy policy](https://abdullatif-kh.github.io/schedule-builder/privacy.html).

## Project layout

```
├── index.html              Home page
├── schedule-builder.html   The organizer
├── privacy.html            Privacy policy
├── s.html                  Short address for shared schedules
├── version.json            Current release, checked by open pages
├── assets
│   ├── css/styles.css
│   ├── img                 Browser logos and the phone gallery
│   └── js
│       ├── builder.js      Schedule generation, ranking and the organizer
│       ├── export.js       Save a schedule as an image
│       ├── gallery.js      Image gallery on the phone home page
│       ├── guide.js        Animated install guide on the home page
│       ├── home.js         Home page
│       ├── i18n.js         Arabic / English and theme
│       ├── import.js       Bookmark importer (courses arrive in the link after #)
│       └── scraper.js      Console script (import without the extension)
└── docs/screenshots
```

Plain HTML, CSS and JavaScript. There is no build step: serve the folder with any static server.

## Contributing

Contributions are welcome, from a bug report to a new feature. Pick whichever way suits you:

- **GitHub:** open an [issue](https://github.com/Abdullatif-kh/schedule-builder/issues) to report a bug or suggest an idea, or send a pull request.
- **LinkedIn:** [Abdullatif Alkhanbashi](https://www.linkedin.com/in/abdullatif-alkhanbashi/)
- **X:** [@abdullatif_kh0](https://x.com/abdullatif_kh0)
- **Email:** [abdullatif.alkhanbashi@gmail.com](mailto:abdullatif.alkhanbashi@gmail.com)

Before a large change, open an issue or get in touch first so we can agree on the approach.

## License

[MIT](LICENSE). You can use, change and share this code, and build your own tool from it, as long as you keep the copyright notice that credits the author.

## Disclaimer

This is an independent student project. It is not affiliated with or endorsed by the Islamic University of Madinah, and it does not register any course for you. Check your schedule on the university site before you rely on it.

## Authors

- [Abdullatif Alkhanbashi](https://github.com/Abdullatif-kh), author
- [Moayad Bahashwan](https://github.com/moayadbah), contributor
