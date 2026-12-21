import { PayoffChart, type Line } from "../components/PayoffChart";
import { callPayoff } from "../payoff";
import type { Lesson } from "./types";

// The deal from lesson 1: a $5 premium for the right to buy at $100.
const yourCall: Line = { name: "Your call", profit: (sharePrice) => callPayoff(sharePrice, 100) - 5 };
const samsShare: Line = { name: "Sam’s share", profit: (sharePrice) => sharePrice - 100 };

export const lesson2: Lesson = {
  id: 2,
  title: "Calls",
  summary: "The right to buy, and why people pay for it.",
  screens: [
    {
      title: "Your deal has a name",
      body: (
        <>
          <p>
            In lesson 1, you paid Maya $5 for the right to buy her Poppyseed share for $100 in three months.
          </p>
          <p>
            An option that lets you <strong>buy</strong> is named a <strong>call</strong>. So you bought a call,
            with a strike price of $100 and a premium of $5.
          </p>
          <p>In this lesson you’ll see a call as a picture, and compare it with simply buying the share.</p>
        </>
      ),
    },
    {
      title: "Your call as a picture",
      body: (
        <>
          <p>
            A <strong>payoff chart</strong>: how you end up for each share price. Higher is better.
          </p>
          <PayoffChart lines={[yourCall]} />
        </>
      ),
    },
    {
      title: "The flat part",
      check: {
        question: "On the left of the chart, where a share costs less than $100, your line was flat. Why?",
        answers: [
          {
            text: "The share price can’t fall any further",
            feedback: "It can. The share price was still falling as you moved left, but your result stayed the same.",
          },
          {
            text: "Maya gives you some of your money back",
            feedback: "She never does. She keeps the $5, and that is exactly what you lose here.",
          },
          {
            text: "You walk away, so you lose $5 however far it falls",
            correct: true,
            feedback: "Below $100 you don’t use the call. At $90 or at $60, all you have lost is the premium.",
          },
        ],
      },
    },
    {
      title: "Where you break even",
      body: (
        <>
          <p>Suppose a share costs $105 on expiry day. You buy Maya’s for $100, which saves you $5.</p>
          <p>
            But you paid $5 for the call, so you end up exactly where you started. This share price is your{" "}
            <strong>break-even price</strong>.
          </p>
          <p>For a call, add the premium to the strike price:</p>
          <p className="sum">$100 + $5 = $105</p>
          <p>Above $105 you come out ahead. Every extra dollar on the share price is an extra dollar for you.</p>
        </>
      ),
    },
    {
      title: "A different call",
      check: {
        question: "Another call also has a strike price of $100, but its premium is $8. What is its break-even price?",
        answers: [
          {
            text: "$92",
            feedback: "At $92 you wouldn’t even use the call, so you would be $8 behind. Add the premium to the strike price.",
          },
          {
            text: "$108",
            correct: true,
            feedback: "$100 + $8 = $108. A more expensive call needs a bigger rise before it pays off.",
          },
          {
            text: "$100",
            feedback: "At $100 the call saves you nothing, so you would be $8 behind. The premium counts too.",
          },
        ],
      },
    },
    {
      title: "Call or share?",
      body: (
        <>
          <p>Your friend Sam bought a share for $100 instead. Compare the two.</p>
          <PayoffChart lines={[yourCall, samsShare]} />
        </>
      ),
    },
    {
      title: "A terrible winter",
      check: {
        question: "The bakery has a terrible winter, and on expiry day a share costs $60. How do you and Sam end up?",
        answers: [
          {
            text: "You are $5 behind, and Sam is $40 behind",
            correct: true,
            feedback: "You walk away and lose only the premium. Sam’s $100 share is now worth $60.",
          },
          {
            text: "You are both $40 behind",
            feedback: "Sam is, because Sam owns the share. You never bought one, so its fall costs you only the premium.",
          },
          {
            text: "You are $45 behind, and Sam is $40 behind",
            feedback: "That would be true if you had to buy the share. You don’t, so you lose the $5 and nothing more.",
          },
        ],
      },
    },
    {
      title: "When a call loses",
      body: (
        <>
          <p>A call can look like the better deal: a small loss if things go badly, and a big gain if they go well.</p>
          <p>
            But suppose the share price hardly moves, and is $100 again on expiry day. Sam has lost nothing, and
            still owns a share. You have lost your whole $5, and your call is over.
          </p>
          <p>
            So being right about the bakery isn’t enough. The price has to rise by more than the premium, and it
            has to do so by expiry day.
          </p>
        </>
      ),
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>A call is the right to buy at the strike price.</li>
            <li>The most its buyer can lose is the premium. The gain keeps growing as the share price rises.</li>
            <li>The break-even price of a call is the strike price plus the premium.</li>
            <li>If the share price stays still, a share loses nothing, but a call can lose everything you paid.</li>
          </ul>
          <p>A call is for when you think a price will rise. Lesson 3 is about protecting yourself from a fall.</p>
        </>
      ),
    },
  ],
};
