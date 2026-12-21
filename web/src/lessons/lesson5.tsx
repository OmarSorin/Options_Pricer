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
  summary: "Why a jumpy share makes an option cost more.",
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
          <p>
            Press play to see one possible three months for each share. Play it a few times, and watch how far each
            line wanders, not just where it ends.
          </p>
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
            by about 22%, so about $22 on a $100 share. Some years less, some more. Comet’s is 50%.
          </p>
          <p>
            Over three months, a typical move is about half the yearly one, 11% for Poppyseed, not a quarter. Ups and
            downs partly cancel out.
          </p>
        </>
      ),
      more: (
        <p>
          A typical move grows with the square root of time: four times as long gives twice the move, not four times.
          That is mostly why, in lesson 4, a call for a year ($11.20) cost about twice a call for three months ($5.01).
        </p>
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
      title: "Why jumpy costs more",
      body: (
        <>
          <p>
            If the share ends below $100, the call pays nothing, whether it fell a little or a lot. Above $100, the
            higher it ends, the more the call pays.
          </p>
          <p>
            Comet makes bigger moves both ways. Its big falls cost you nothing extra, but its big rises pay a lot. So
            its call is worth more. Try the slider:
          </p>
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
            text: "Comet’s share is more likely to rise",
            feedback: "It isn’t: Comet is no more likely to rise than to fall. Its moves are bigger in both directions, and only the big rises count for the call.",
          },
          {
            text: "Comet makes bigger moves both ways, and only the moves up count for the call",
            correct: true,
            feedback: "A big fall costs you no more than a small one: only the premium. A big rise pays a lot. So bigger moves make the call worth more.",
          },
          {
            text: "Comet is riskier, and risky things always cost more",
            feedback: "Risk alone isn’t the reason. The call costs more because a big rise pays a lot, while a big fall costs only the premium.",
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
            You have now seen the main things that go into an option’s price. Lesson 6 shows how a computer puts them
            together.
          </p>
        </>
      ),
    },
  ],
};
