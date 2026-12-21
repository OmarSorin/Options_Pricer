import { COMET_SIGMA, POPPYSEED_SIGMA } from "../api";
import { PathChart, type Company } from "../components/PathChart";
import { PriceExplorer } from "../components/PriceExplorer";
import type { Lesson } from "./types";

// Every price and chance quoted in this text is checked against optionlab by
// tests/test_lesson_prices.py.

const poppyseed: Company = { name: "Poppyseed Bakery", sigma: POPPYSEED_SIGMA };
const comet: Company = { name: "Comet Café", sigma: COMET_SIGMA };

export const lesson5: Lesson = {
  id: 5,
  title: "Volatility",
  summary: "Why a jumpy share makes a dearer option.",
  screens: [
    {
      title: "Two shares, both $100",
      body: (
        <>
          <p>
            Remember the big café from lesson 3, the one opening across the street? It’s called Comet Café, and its
            share also costs $100 today.
          </p>
          <p>
            But the two are very different. Poppyseed is an old, steady bakery. Comet is new and exciting: some weeks
            everyone wants its shares, and some weeks nobody does.
          </p>
          <p>Let’s see what that looks like.</p>
        </>
      ),
    },
    {
      title: "Watch them move",
      body: (
        <>
          <p>Press play to see one possible three months for each share. Then play it a few more times.</p>
          <PathChart companies={[poppyseed, comet]} />
        </>
      ),
      more: (
        <p>
          These paths come from the computer model that prices the options, not from real shares. In the model,
          Poppyseed ends above $130 about 1 time in 100. Comet does about 13 times in 100.
        </p>
      ),
    },
    {
      title: "This has a name",
      body: (
        <>
          <p>
            How much a share price usually moves is called its <strong>volatility</strong>. A calm share has low
            volatility. A jumpy share has high volatility.
          </p>
          <p>
            It’s given as a percentage for a year. Poppyseed’s is 22%: in a typical year, its price moves up or down
            by about 22%. Comet’s is 50%.
          </p>
        </>
      ),
    },
    {
      title: "Which is which?",
      check: {
        question: "Both shares cost $100 today. Which one is more likely to cost over $130 in three months?",
        answers: [
          {
            text: "Poppyseed, because it’s a steady business",
            feedback: "Steady means it rarely moves far, in either direction. Getting to $130 needs a big move.",
          },
          {
            text: "Comet, because its price moves more",
            correct: true,
            feedback: "Big moves are what Comet does. The same goes for big falls: it is also more likely to end below $70.",
          },
          {
            text: "Both equally, because both cost $100 today",
            feedback: "They start in the same place, but Comet’s price wanders much further. Play the chart again to see.",
          },
        ],
      },
    },
    {
      title: "What the calls pay",
      body: (
        <>
          <p>
            Now imagine a call on each share, with a strike of $100, just like Maya’s. Play a few times, and watch
            what each call pays.
          </p>
          <PathChart companies={[poppyseed, comet]} showCall />
        </>
      ),
    },
    {
      title: "Why jumpy means dearer",
      body: (
        <>
          <p>
            When Comet jumps up, its call can pay a lot. When Comet falls, its call pays nothing, and Poppyseed’s pays
            nothing either.
          </p>
          <p>
            So big falls cost the call’s owner no more than small ones, but big rises pay much more. A jumpy share
            gives more chances of a big payout, and that is worth paying for.
          </p>
          <p>Move the slider to change the volatility, and watch the fair price of a three-month $100 call.</p>
          <PriceExplorer vary="volatility" />
        </>
      ),
    },
    {
      title: "Comet’s call",
      check: {
        question: "Poppyseed’s call is worth $5.01. Comet’s, with the same strike and time, is worth $10.52. Why?",
        answers: [
          {
            text: "Comet’s share costs more",
            feedback: "Both shares cost $100 today. The difference is how far their prices move.",
          },
          {
            text: "Comet is more likely to make a big jump up, which the call would pay out",
            correct: true,
            feedback: "And a big fall still costs only the premium. More big moves mean a dearer call.",
          },
          {
            text: "Exciting companies always grow faster",
            feedback: "Comet could just as well fall. Volatility is about how far the price moves, not which way.",
          },
        ],
      },
    },
    {
      title: "Insurance costs more too",
      body: (
        <>
          <p>
            The same goes for puts. A jumpy share is more likely to crash, so protecting it costs more, just as bike
            insurance costs more where many bikes are stolen.
          </p>
          <PriceExplorer vary="volatility" option="put" />
          <p>Protecting a Poppyseed share for three months is worth $3.77. Protecting a Comet share is worth $9.28.</p>
        </>
      ),
      more: (
        <p>
          Traders also turn this around. From the price people pay for an option, they work out the volatility that
          price implies, called the <strong>implied volatility</strong>. When markets are scared, option prices rise,
          and so does this number. One well-known index of it is nicknamed the “fear gauge”.
        </p>
      ),
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>Volatility is how much a share price usually moves, as a percentage for a year.</li>
            <li>It says how far the price moves, not which way.</li>
            <li>Higher volatility makes both calls and puts cost more: big moves can pay a lot, and the most you can lose is still the premium.</li>
          </ul>
          <p>
            You have now seen everything that goes into an option’s price. Lesson 6 shows how a computer puts it all
            together.
          </p>
        </>
      ),
    },
  ],
};
