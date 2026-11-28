# final  Africa Map Challenge

Build a single page web app called Map Quiz that teaches the 54 countries of Africa.

Show an interactive map of Africa where every country is a separate clickable shape. Use real country boundaries from a free public data source such as Natural Earth, and make sure all 54 African countries can be clicked and highlighted. Make small countries such as Gambia, Eswatini, Lesotho, and Djibouti easy to click, for example with a zoom control or a larger click area.

Start with a short intro screen that says what the app is and has a Start button.

The quiz has two question types that alternate:

1. Locate: show a country name and ask the learner to click that country on the map.

2. Name: highlight a country on the map and ask the learner to pick its name from four choices.

After each answer, show immediate feedback. If correct, say so and highlight the country in green. If wrong, highlight the correct country in green and the country the learner chose in red, and show a short message naming both, such as "You chose Niger. The correct answer is Nigeria."

Present the countries in a fixed order that is the same every time. Keep the list of countries and the logic that picks the next question in separate files so the order can be replaced later.

A session is 10 questions. Show a progress indicator such as "Question 3 of 10". At the end, show the score and the list of countries the learner missed, with a button to start again.

Keep the design simple and clean. No login or account is needed, and no server or database should be used.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b848dde9-6e64-4e93-8771-896b43e03c88).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
