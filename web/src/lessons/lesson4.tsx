import { PathChart } from "../components/PathChart";
import { PriceExplorer } from "../components/PriceExplorer";
import { POPPYSEED_SIGMA } from "../api";
import type { Lesson } from "./types";

// Every price quoted in this text is checked against optionlab by tests/test_lesson_prices.py.

export const lesson4: Lesson = {
  id: 4,
  title: "What makes an option cost more",
  summary: "Price, time and the strike.",
  screens: [
    {
      title: "Where did $5 come from?",
      body: (
        <>
          <p>Maya asked $5 for your call and $4 for your put. Where do prices like these come from?</p>
          <p>
            If Maya asks too much, nobody buys. If she asks too little, she gives money away. She wants a{" "}
            <strong>fair price</strong>: one where, on average, neither of you comes out ahead.
          </p>
          <p>
            On average over what? Over all the ways the next three months could go. That is hard to work out by hand,
            so a computer does it. Every price in this lesson is calculated as you move the slider, with a famous
            formula you’ll meet in lesson 6.
          </p>
          <p>A few things decide the price. Let’s change them one at a time.</p>
        </>
      ),
      more: (
        <p>
          The formula also uses the interest rate (5% a year here) and the money some companies pay their
          shareholders each year (dividends; Poppyseed pays none). They matter less, so this lesson keeps them fixed.
        </p>
      ),
    },
    {
      title: "The share price today",
      body: (
        <>
          <p>Suppose Poppyseed’s share cost something else today. Move the slider and watch the fair price of Maya’s call.</p>
          <PriceExplorer vary="share" />
        </>
      ),
      more: (
        <p>
          At $120, the call is worth about $21.43, a little more than the $20 it would save you if you could use it
          today. The extra is for what might still happen in the next three months.
        </p>
      ),
    },
    {
      title: "A head start",
      check: {
        question: "Why does a higher share price today make the call cost more?",
        answers: [
          {
            text: "The call is closer to paying something",
            correct: true,
            feedback: "A call pays when the share ends above $100. The higher it starts, the more likely that is, and the more it may pay.",
          },
          {
            text: "The premium is always a set percentage of the share price",
            feedback: "Then a call on an $80 share would cost almost as much as one on a $100 share. It costs about 10 cents, because the share would need a big rise before the call pays anything.",
          },
          {
            text: "A share that has risen will keep rising",
            feedback: "Nobody knows where it goes next. What counts is the head start it already has.",
          },
        ],
      },
    },
    {
      title: "Time until expiry",
      body: (
        <>
          <p>Now keep the share at $100, and change how long the call lasts.</p>
          <PriceExplorer vary="months" />
          <p>A call for one month is worth $2.74. A call for a whole year is worth $11.20.</p>
        </>
      ),
    },
    {
      title: "Why time costs money",
      check: {
        question: "A longer call costs more. Why?",
        answers: [
          {
            text: "Maya charges a fee for every month",
            feedback: "There is no fee. The price comes only from what the call might pay on expiry day.",
          },
          {
            text: "There is more time for the share price to rise above the strike",
            correct: true,
            feedback: "And if it falls, you still lose only the premium. More time means more chances, so the call is worth more.",
          },
          {
            text: "Share prices always rise over time",
            feedback: "They don’t, and a share can fall too. But a fall costs you only the premium, while a rise can pay a lot.",
          },
        ],
      },
    },
    {
      title: "The strike price",
      body: (
        <>
          <p>Now change the strike price: the price Maya lets you buy at.</p>
          <PriceExplorer vary="strike" />
          <p>A lower strike means you would buy more cheaply, so the call is worth more.</p>
        </>
      ),
    },
    {
      title: "Which call costs most?",
      check: {
        question: "A Poppyseed share costs $100 today. Which of these calls costs the most?",
        answers: [
          {
            text: "Strike $110, expiry in 1 month",
            feedback: "This is the cheapest, about 23 cents. The strike is high, and there is little time to get there.",
          },
          {
            text: "Strike $100, expiry in 3 months",
            feedback: "That is Maya’s call, about $5. Another one beats it on both strike and time.",
          },
          {
            text: "Strike $90, expiry in 6 months",
            correct: true,
            feedback: "It is worth about $13.86. A low strike and lots of time both push the price up.",
          },
        ],
      },
    },
    {
      title: "And for puts?",
      body: (
        <>
          <p>A put pays when the share price falls, so the share price works the other way. Try it.</p>
          <PriceExplorer vary="share" option="put" />
          <p>
            At $100, the fair price of the put from lesson 3 is $3.77. Maya rounded it up to $4.
          </p>
        </>
      ),
      more: (
        <>
          <p>
            The strike works the other way too: a higher strike lets you sell for more, so the put costs more. And
            more time usually makes a put more expensive, for the same reason as a call: more room for the price to
            move.
          </p>
          <p>
            <strong>Why only usually? Interest.</strong> A put pays later, and money later is worth a little less than
            money now (lesson 6 explains why). So at $60 the put is worth $38.76, a little less than the $40 it would
            save you today. When a put is already far ahead like this, more time can even make it cheaper: for a whole
            year, it is worth $35.23.
          </p>
          <p>
            Interest is also why, with the share at $100, Maya’s call costs $1.24 more than her put ($5.01 against
            $3.77), whatever the volatility.
          </p>
        </>
      ),
    },
    {
      title: "One more thing",
      body: (
        <>
          <p>
            The formula needs one more thing: how much the share price moves around. Press play to see one possible
            three months for Poppyseed, and what Maya’s call would pay at the end.
          </p>
          <PathChart companies={[{ name: "Poppyseed Bakery", sigma: POPPYSEED_SIGMA }]} showCall />
          <p className="note">
            Play it a few times. Every path is different, but Poppyseed’s rarely wander very far.
          </p>
        </>
      ),
      more: (
        <p>
          These paths come from the same computer model that prices the options. It is not a forecast: nobody
          knows how the real price would move. Lesson 6 shows how thousands of paths like these give a price.
        </p>
      ),
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>A fair price is one where, on average, neither the buyer nor the seller comes out ahead.</li>
            <li>A call costs more when the share price is higher, the strike is lower, or there is more time.</li>
            <li>A put costs more when the share price is lower or the strike is higher.</li>
          </ul>
          <p>How much the share moves around matters too. Lesson 5 is all about that.</p>
        </>
      ),
    },
  ],
};
